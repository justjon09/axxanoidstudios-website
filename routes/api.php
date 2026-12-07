<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CmsSchemaController;
use App\Http\Controllers\Api\CmsEntryController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\SeoController;
use App\Http\Controllers\Api\AdController;
use App\Http\Middleware\VerifyRemoteApiKey;
use App\Http\Middleware\VerifyYoursTruly;
use App\Http\Controllers\Api\RemoteTaskController;
use App\Http\Controllers\Api\RegisterController;

// Public Dynamic Content Endpoints
Route::get('/site-config', [DashboardController::class, 'siteConfig']);
Route::get('/content/{schemaSlug}', [CmsEntryController::class, 'index']);
Route::get('/content/{schemaSlug}/{entrySlug}', [CmsEntryController::class, 'show']);
Route::get('/theme/{schemaSlug}', [CmsEntryController::class, 'themeIndex']);
Route::get('/theme/{schemaSlug}/{entrySlug}', [CmsEntryController::class, 'themeShow']);
Route::get('/theme-blueprint/{schemaSlug}', [CmsEntryController::class, 'themeBlueprint']);
Route::get('/theme-blueprint/{schemaSlug}/{entrySlug}', [CmsEntryController::class, 'themeBlueprintShow']);
Route::middleware(['throttle:10,1'])
    ->post('/leads', [LeadController::class, 'store']);
Route::get('/ads/{group}', [AdController::class, 'byGroup']);
Route::get('/track/open/{token}', [LeadController::class, 'trackOpen']);
Route::get('/track/click/{token}', [LeadController::class, 'trackClick']);

// Admin CMS Endpoints
Route::middleware(['web', 'throttle:5,1'])
     ->post('/auth/login', [AuthController::class, 'login']);
Route::middleware(['web', 'throttle:5,1'])
    ->post('/auth/2fa/verify', [AuthController::class, 'verifyTwoFactor']);
Route::prefix('admin')
    ->middleware(['web', 'auth:web'])
    ->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Dashboard Stats & Operational Options
        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
        Route::get('/options/{key}', [DashboardController::class, 'getOption']);
        Route::put('/options/{key}', [DashboardController::class, 'saveOption']);

        // Schemas & Field Blueprints
        Route::get('/schemas', [CmsSchemaController::class, 'index']);
        Route::post('/schemas', [CmsSchemaController::class, 'store']);
        Route::get('/schemas/{id}', [CmsSchemaController::class, 'show']);
        Route::put('/schemas/{id}', [CmsSchemaController::class, 'update']);
        Route::delete('/schemas/{id}', [CmsSchemaController::class, 'destroy']);
        Route::post('/schemas/{id}/fields', [CmsSchemaController::class, 'addField']);
        Route::delete('/schemas/{id}/fields/{fieldId}', [CmsSchemaController::class, 'deleteField']);

        // Entries
        Route::get('/entries/{schemaSlug}', [CmsEntryController::class, 'index']);
        Route::post('/entries/{schemaSlug}', [CmsEntryController::class, 'store']);
        Route::get('/entry/{id}', [CmsEntryController::class, 'showAdmin']);
        Route::put('/entries/{id}', [CmsEntryController::class, 'update']);
        Route::delete('/entries/{id}', [CmsEntryController::class, 'destroy']);

        // Media & Leads
        Route::get('/media', [MediaController::class, 'index']);
        Route::post('/media/upload', [MediaController::class, 'upload']);
        Route::get('/leads', [LeadController::class, 'index']);
        Route::get('/leads/{id}', [LeadController::class, 'show']);
        Route::put('/leads/{id}', [LeadController::class, 'update']);
        Route::post('/leads/{id}/notes', [LeadController::class, 'storeNote']);
        Route::post('/leads/{id}/emails', [LeadController::class, 'sendEmail']);

        // SEO & 301 Redirects
        Route::get('/redirects', [SeoController::class, 'index']);
        Route::post('/redirects', [SeoController::class, 'store']);
        Route::delete('/redirects/{id}', [SeoController::class, 'destroy']);

        // 2FA
        Route::get('/2fa/status', [AuthController::class, 'twoFactorStatus']);
        Route::post('/2fa/setup', [AuthController::class, 'setupTwoFactor']);
        Route::post('/2fa/confirm', [AuthController::class, 'confirmTwoFactor']);
        Route::post('/2fa/disable', [AuthController::class, 'disableTwoFactor']);
    }
);

Route::prefix('remote')
    ->middleware([VerifyRemoteApiKey::class, 'throttle:60,1'])
    ->group(function () {
        Route::post('/tasks', [RemoteTaskController::class, 'storeTask']);
        Route::get('/tasks/{slug}', [RemoteTaskController::class, 'showTask']);
        Route::get('/task-leads', [RemoteTaskController::class, 'pollLeads']);
        Route::patch('/task-leads/{id}', [RemoteTaskController::class, 'updateLeadStatus']);
        Route::post('/task-leads/{id}/notes', [RemoteTaskController::class, 'addLeadNote']);
        Route::post('/task-leads/{id}/emails', [RemoteTaskController::class, 'sendLeadEmail']);
        Route::get('/task-use', [RemoteTaskController::class, 'taskUse']);
    }
);

Route::prefix('axx')
    ->middleware([VerifyYoursTruly::class, 'throttle:60,1'])
    ->group(function () {
        Route::post('/register', [RegisterController::class, 'store']);
    }
);