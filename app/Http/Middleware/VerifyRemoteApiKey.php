<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyRemoteApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $configuredKey = config('services.tasks.api_key');
        $providedKey = $request->header('X-API-KEY');

        if (!$configuredKey || !$providedKey || !hash_equals($configuredKey, $providedKey)) {
            return response()->json(['message' => 'Unauthorized remote API key.'], 401);
        }

        return $next($request);
    }
}