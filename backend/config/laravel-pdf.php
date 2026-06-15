<?php

return [
    /*
    |--------------------------------------------------------------------------
    | PDF Driver
    |--------------------------------------------------------------------------
    |
    | Spatie Laravel PDF supports different drivers for PDF generation.
    | We use 'dompdf' to ensure compatibility without headless Chromium.
    |
    */
    'driver' => env('LARAVEL_PDF_DRIVER', 'dompdf'),
];
