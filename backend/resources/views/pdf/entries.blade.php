<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Yadawari Diary Export</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1a1a1a;
            line-height: 1.6;
            margin: 20px;
        }
        
        .header {
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 20px;
            margin-bottom: 40px;
            text-align: center;
        }
        
        .logo-title {
            font-size: 28px;
            font-weight: bold;
            color: #111827;
            letter-spacing: 1px;
            margin: 0;
        }
        
        .subtitle {
            font-size: 14px;
            color: #6b7280;
            margin-top: 5px;
        }

        .cover-page {
            text-align: center;
            padding-top: 150px;
            page-break-after: always;
        }

        .cover-title {
            font-size: 36px;
            font-weight: 800;
            color: #111827;
            margin-bottom: 10px;
        }

        .cover-date {
            font-size: 16px;
            color: #4b5563;
            margin-top: 20px;
        }

        .entry-container {
            margin-bottom: 40px;
            page-break-inside: avoid;
        }

        .entry-header {
            margin-bottom: 15px;
            border-bottom: 1px solid #f3f4f6;
            padding-bottom: 8px;
        }

        .entry-date {
            font-size: 18px;
            font-weight: 700;
            color: #2563eb;
            margin: 0;
        }

        .entry-content {
            font-size: 14px;
            color: #374151;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .page-break {
            page-break-after: always;
        }
    </style>
</head>
<body>

    <!-- Cover Page -->
    <div class="cover-page">
        <h1 class="cover-title">YADAWARI</h1>
        <div style="font-size: 18px; color: #4b5563; letter-spacing: 2px; text-transform: uppercase;">Personal Diary Export</div>
        <div style="width: 60px; height: 3px; background-color: #2563eb; margin: 40px auto;"></div>
        <p class="cover-date">Generated on {{ now()->format('F d, Y') }}</p>
        <p style="font-size: 12px; color: #9ca3af; margin-top: 100px;">All entries are securely stored and decrypted for this export.</p>
    </div>

    <!-- Diary Entries -->
    @foreach ($entries as $index => $entry)
        <div class="entry-container">
            <div class="entry-header">
                <h2 class="entry-date">{{ \Carbon\Carbon::parse($entry->date)->format('F d, Y') }}</h2>
            </div>
            <div class="entry-content">{{ $entry->content }}</div>
        </div>

        @if (!$loop->last)
            <div class="page-break"></div>
        @endif
    @endforeach

</body>
</html>
