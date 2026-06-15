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
                // Try to decrypt the raw value in the database.
                // Since Laravel's 'encrypted' cast serializes values, we use Crypt::decrypt()
                Crypt::decrypt($rawContent);
            } catch (DecryptException $e) {
                // Decryption failed, which means it is stored in plaintext.
                // We encrypt it and save it directly in the DB to bypass Eloquent casts.
                $encryptedContent = Crypt::encrypt($rawContent);
                
                \Illuminate\Support\Facades\DB::table('entries')
                    ->where('id', $entry->id)
                    ->update(['content' => $encryptedContent]);

                $count++;
            }
        }

        $this->info("Successfully encrypted {$count} unencrypted entries.");
    }
}
