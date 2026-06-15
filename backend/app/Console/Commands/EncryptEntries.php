<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Entry;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Contracts\Encryption\DecryptException;

class EncryptEntries extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:encrypt-entries';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Encrypt all existing unencrypted database entries';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $entries = Entry::all();
        $count = 0;

        foreach ($entries as $entry) {
            $rawContent = $entry->getRawOriginal('content');
            if (empty($rawContent)) {
                continue;
            }

            try {
                // Try to decrypt the raw value in the database.
                // If it decrypts successfully, it's already encrypted.
                Crypt::decryptString($rawContent);
            } catch (DecryptException $e) {
                // Decryption failed, which means it is stored in plaintext.
                // We encrypt it and save it.
                $entry->content = $rawContent; // setting it will apply the 'encrypted' cast automatically
                $entry->save();
                $count++;
            }
        }

        $this->info("Successfully encrypted {$count} unencrypted entries.");
    }
}
