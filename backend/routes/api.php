<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\EntryController;
use Illuminate\Support\Facades\Route;

Route::get('/auth/google', [AuthController::class, 'redirect']);
Route::get('/auth/google/callback', [AuthController::class, 'callback']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::delete('/account', [AuthController::class, 'deleteAccount']);
    Route::patch('/profile', [AuthController::class, 'updateProfile']);

    Route::get('/entries', [EntryController::class, 'index']);
    Route::get('/entries/{date}', [EntryController::class, 'show']);
    Route::post('/entries/{date}', [EntryController::class, 'save']);
    Route::post('/export', [EntryController::class, 'export']);
    Route::get('/export/{jobId}/status', [EntryController::class, 'exportStatus']);
    Route::get('/export/{jobId}/download', [EntryController::class, 'download']);
});
