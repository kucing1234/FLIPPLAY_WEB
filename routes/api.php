<?php

use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserCollectionController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Creator\MediaController as CreatorMediaController;
use Illuminate\Support\Facades\Route;

// Public Modul 4 routes
Route::apiResource('media', MediaController::class)->parameters(['media' => 'media']);
Route::apiResource('users', UserController::class)->only(['index', 'store', 'show']);

Route::get('users/{user}/collection', [UserCollectionController::class, 'index']);
Route::post('users/{user}/collection', [UserCollectionController::class, 'store']);
Route::delete('users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', CreatorMediaController::class)
            ->parameters(['media' => 'media']);
    });
});
