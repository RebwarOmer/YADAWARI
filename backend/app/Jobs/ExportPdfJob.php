<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Models\Entry;
use Spatie\LaravelPdf\Facades\Pdf;
use Illuminate\Support\Facades\Cache;

class ExportPdfJob implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    protected $userId;
    protected $jobId;

    /**
     * Create a new job instance.
     */
    public function __construct($userId, $jobId)
    {
        $this->userId = $userId;
        $this->jobId = $jobId;
    }

    /**
     * Execute the job.
     */
    public function handle()
    {
        try {
            // Fetch all entries for this user, sorted chronologically
            $entries = Entry::where('user_id', $this->userId)
                ->orderBy('date', 'asc')
                ->get();

            // Ensure exports directory exists
            $exportDirectory = storage_path('app/exports');
            if (!file_exists($exportDirectory)) {
                mkdir($exportDirectory, 0755, true);
            }

            $pdfPath = "{$exportDirectory}/{$this->jobId}.pdf";

            // Generate PDF using our clean Blade template and the dompdf driver
            Pdf::view('pdf.entries', ['entries' => $entries])
                ->driver('dompdf')
                ->save($pdfPath);

            // Update status to completed with the authorized user context
            Cache::put("export_{$this->jobId}", [
                'status' => 'completed',
                'user_id' => $this->userId
            ], 3600);

        } catch (\Exception $e) {
            logger()->error("PDF Export failed for Job {$this->jobId}: " . $e->getMessage());

            Cache::put("export_{$this->jobId}", [
                'status' => 'failed',
                'user_id' => $this->userId
            ], 3600);
        }
    }
}
