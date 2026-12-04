<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class VerifyYoursTruly
{
    public function handle(Request $request, Closure $next): Response
    {
        $configuredKey = config('services.tasks.api_key');
        $providedKey = $request->header('X-API-KEY');
        $providedUser = $request->header('X-API-AID');
        $providedAxx = $request->header('IS-AXXANOID');

        if (
            $configuredKey && 
            $providedKey &&
            hash_equals($configuredKey, $providedKey) &&
            $providedUser &&
            $providedAxx &&
            Auth::validate([
                'name' => $providedUser,
                'password' => $providedAxx,
            ])
        ) {
            return $next($request);
        }

        return response()->json(['message' => 'Unauthorized remote API key.'], 401);
    }
}