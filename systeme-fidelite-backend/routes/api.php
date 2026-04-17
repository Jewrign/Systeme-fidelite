<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PointsController;
use App\Http\Controllers\RecompenseController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
  Route::get('/me', [AuthController::class, 'me']);
  Route::post('/logout', [AuthController::class, 'logout']);
  Route::get('/user/points', [PointsController::class, 'balance']);
  Route::post('/points/gagner', [PointsController::class, 'gagner']);
  Route::get('/recompenses', [RecompenseController::class, 'index']);
  Route::post('/recompenses/{id}/echanger', [RecompenseController::class, 'echanger']);

  Route::get('/points/balance',  [PointsController::class, 'balance']);
  Route::get('/points/historique',  [PointsController::class, 'historique']);
  Route::post('/points/earn',    [PointsController::class, 'earn']);

  Route::get('/rewards',                    [RecompenseController::class, 'index']);
  Route::post('/rewards/{id}/redeem',       [RecompenseController::class, 'redeem']);
  Route::get('/rewards/my-redemptions',     [RecompenseController::class, 'myRedemptions']);
});

Route::middleware(['auth:sanctum', 'est_admin'])->prefix('admin')->group(function () {
  Route::get('/stats',                        [AdminController::class, 'stats']);
  Route::get('/clients',                      [AdminController::class, 'clients']);
  Route::post('/clients/{id}/points',         [AdminController::class, 'adjustPoints']);
  Route::post('/rewards',                     [AdminController::class, 'createReward']);
  Route::put('/rewards/{id}',                 [AdminController::class, 'updateReward']);
  Route::delete('/rewards/{id}',              [AdminController::class, 'deleteReward']);
  Route::put('/rules',                        [AdminController::class, 'updateRule']);
});
