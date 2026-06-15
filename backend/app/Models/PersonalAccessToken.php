<?php

namespace App\Models;

use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\PersonalAccessToken as SanctumToken;

class PersonalAccessToken extends SanctumToken
{
    /**
     * Cache token lookups to avoid a Neon DB round trip on every request.
     * We store raw attributes (plain array) instead of the model object
     * to avoid PHP unserialize() failing when the class isn't autoloaded yet.
     */
    public static function findToken($token)
    {
        $cacheKey = 'sanctum_token_' . hash('sha256', $token);

        $attributes = Cache::remember($cacheKey, 300, function () use ($token) {
            $found = parent::findToken($token);
            return $found ? $found->getAttributes() : null;
        });

        if (!$attributes) return null;

        $model = new static();
        $model->setRawAttributes($attributes);
        $model->exists = true;
        return $model;
    }
}
