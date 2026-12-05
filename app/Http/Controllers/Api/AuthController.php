<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\TotpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::validate($credentials)) {
            return response()->json(['message' => 'Invalid credentials'], 422);
        }

        $user = User::where('email', $credentials['email'])->firstOrFail();

        if ($user->id !== 1) {
            return response()->json(['message' => 'Invalid credentials'], 422);
        }

        if ($user->two_factor_confirmed_at && $user->two_factor_secret) {
            $request->session()->put('2fa_user_id', $user->id);
            $request->session()->put('2fa_remember', $request->boolean('remember'));

            return response()->json([
                'requires_2fa' => true,
                'message' => 'Two-factor authentication code required.',
            ]);
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return response()->json(['user' => $user, 'message' => 'Authenticated']);
    }

    public function verifyTwoFactor(Request $request)
    {
        $request->validate([
            'code' => 'required|digits:6',
        ]);

        $userId = $request->session()->get('2fa_user_id');
        if (!$userId) {
            return response()->json(['message' => '2FA session expired. Please log in again.'], 401);
        }

        $user = User::findOrFail($userId);

        if (!$user->two_factor_secret || !TotpService::verifyCode($user->two_factor_secret, $request->input('code'))) {
            return response()->json(['message' => 'Invalid 6-digit authentication code.'], 422);
        }

        $remember = (bool) $request->session()->pull('2fa_remember', false);
        $request->session()->forget('2fa_user_id');

        Auth::login($user, $remember);
        $request->session()->regenerate();

        return response()->json(['user' => $user, 'message' => 'Authenticated']);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return response()->json(['message' => 'Logged out']);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'two_factor_enabled' => (bool) $user->two_factor_confirmed_at,
        ]);
    }

    public function twoFactorStatus(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'enabled' => (bool) $user->two_factor_confirmed_at,
            'confirmed_at' => $user->two_factor_confirmed_at,
        ]);
    }

    public function setupTwoFactor(Request $request)
    {
        $user = $request->user();
        $secret = TotpService::generateSecret();

        $user->two_factor_secret = $secret;
        $user->two_factor_confirmed_at = null;
        $user->save();

        return response()->json([
            'secret' => $secret,
            'otpauth_uri' => TotpService::getProvisioningUri($user->email, $secret),
        ]);
    }

    public function confirmTwoFactor(Request $request)
    {
        $request->validate(['code' => 'required|digits:6']);
        $user = $request->user();

        if (!$user->two_factor_secret || !TotpService::verifyCode($user->two_factor_secret, $request->input('code'))) {
            return response()->json(['message' => 'Invalid verification code.'], 422);
        }

        $user->two_factor_confirmed_at = now();
        $user->save();

        return response()->json(['enabled' => true, 'message' => '2FA enabled successfully.']);
    }

    public function disableTwoFactor(Request $request)
    {
        $request->validate(['password' => 'required|current_password']);
        $user = $request->user();

        $user->two_factor_secret = null;
        $user->two_factor_confirmed_at = null;
        $user->save();

        return response()->json(['enabled' => false, 'message' => '2FA disabled.']);
    }
}