<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUlids;

class Entry extends Model
{
    use HasUlids;

    protected $fillable = ['user_id', 'date', 'content', 'is_locked'];

    protected $casts = [
        'date' => 'date:Y-m-d',
        'is_locked' => 'boolean',
        'content' => 'encrypted',
    ];

    protected $appends = [];

    protected function serializeDate(\DateTimeInterface $date): string
    {
        return $date->format('Y-m-d');
    }
}
