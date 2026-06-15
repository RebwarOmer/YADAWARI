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
        $entries = \Illuminate\Support\Facades\DB::table('entries')->get();
        $count = 0;

        foreach ($entries as $entry) {
            $rawContent = $entry->content;
            if (empty($rawContent)) {
                continue;
            }

            try {
                // Try to decrypt using decryptString() to match Laravel's native 'encrypted' cast,
                // which encrypts/decrypts strings without PHP serialization (serialize = false).
                Crypt::decryptString($rawContent);
            } catch (DecryptException $e) {
                // Decryption failed, which means it is stored in plaintext.
                // We encrypt it using encryptString() so it is compatible with the model cast.
                $encryptedContent = Crypt::encryptString($rawContent);
                
                \Illuminate\Support\Facades\DB::table('entries')
                    ->where('id', $entry->id)
                    ->update(['content' => $encryptedContent]);

                $count++;
            }
        }

        $this->info("Successfully encrypted {$count} unencrypted entries.");
    }
}
