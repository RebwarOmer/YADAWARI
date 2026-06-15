<?php

namespace App\Http\Controllers;

use App\Models\Entry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use Carbon\Carbon;

class EntryController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $cursor = $request->query('cursor', now()->format('Y-m-d'));
        $isLoadingOlder = $request->query('older', false);

        if ($isLoadingOlder) {
            $executed = RateLimiter::attempt(
                'load_older_' . $userId,
                1,
                function() {},
                1
            );
            if (!$executed) {
                return response()->json(['message' => 'Too fast'], 429);
            }
        }

        // Version-based cache key: bumped on every save() so all pages
        // for this user are invalidated at once without needing cache tags.
        $version = Cache::get("entries_v_{$userId}", 0);
        $cacheKey = "entries_list_{$userId}_{$cursor}_v{$version}";

        $entries = Cache::remember($cacheKey, 300, function () use ($userId, $cursor) {
            return Entry::where('user_id', $userId)
                ->where('date', '<=', $cursor)
                ->orderBy('date', 'desc')
                ->limit(5)
                ->get()
                ->toArray();
        });

        return response()->json($entries);
    }

    public function show(Request $request, $date)
    {
        $userId = $request->user()->id;
        $isOld = Carbon::parse($date)->lt(today());

        if ($isOld) {
            $entry = Cache::remember(
                "entry_{$userId}_{$date}",
                86400,
                function () use ($userId, $date) {
                    $model = Entry::where('user_id', $userId)->where('date', $date)->first();
                    return $model ? $model->toArray() : null;
                }
            );
        } else {
            $entry = Entry::where('user_id', $userId)->where('date', $date)->first();
        }

        return response()->json($entry);
    }

    public function save(Request $request, $date)
    {
        $request->validate(['content' => 'nullable|string']);
        $userId = $request->user()->id;

        $entry = Entry::updateOrCreate(
            ['user_id' => $userId, 'date' => $date],
            ['content' => $request->content]
        );

        // Bust the individual entry cache
        Cache::forget("entry_{$userId}_{$date}");

        // Bump the version → invalidates ALL cached index() pages for this user
        $version = Cache::get("entries_v_{$userId}", 0);
        Cache::put("entries_v_{$userId}", $version + 1, 86400 * 30);

        return response()->json($entry);
    }

    public function export(Request $request)
    {
        $jobId = uniqid('export_', true);
        $userId = $request->user()->id;
        
        Cache::put("export_{$jobId}", [
            'status' => 'processing',
            'user_id' => $userId
        ], 3600);

        \App\Jobs\ExportPdfJob::dispatch($userId, $jobId)->onConnection('sync');
        return response()->json(['job_id' => $jobId]);
    }

    public function exportStatus(Request $request, $jobId)
    {
        $cached = Cache::get("export_{$jobId}");
        if (!$cached) {
            return response()->json(['status' => 'not_found'], 404);
        }

        // Return only the status string to the frontend
        return response()->json([
            'status' => is_array($cached) ? $cached['status'] : $cached
        ]);
    }

    public function download(Request $request, $jobId)
    {
        $cached = Cache::get("export_{$jobId}");
        if (!$cached || !is_array($cached)) {
            return response()->json(['message' => 'Export not found'], 404);
        }

        // Verify the export belongs to the requesting user
        if ($cached['user_id'] !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($cached['status'] !== 'completed') {
            return response()->json(['message' => 'Export not ready'], 400);
        }

        $path = storage_path("app/exports/{$jobId}.pdf");
        if (!file_exists($path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return response()->download($path, 'yadawari_export.pdf');
    }
}

