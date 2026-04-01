<?php
// routes/api.php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PackController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\DemandePersonnaliseeController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TestimonialController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\AgentProfileController;
use App\Http\Controllers\GroupeController;
use App\Http\Controllers\Admin\AgentManagementController;
use App\Http\Controllers\StripePaymentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ==========================================
// ROUTES PUBLIQUES (SANS AUTHENTIFICATION)
// ==========================================

// Authentification
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/check-email', [AuthController::class, 'checkEmail']);

// Password Reset
Route::post('/reset-password-direct', [PasswordResetController::class, 'resetPassword']);
//groupes
Route::get('/packs/{id}/groupes-disponibles', [GroupeController::class, 'getGroupesDisponibles']);
// Chat public
Route::post('/chat', [ChatController::class, 'chat']);

// Packs publics
Route::get('/packs/public', [PackController::class, 'public']);
Route::get('/packs/filter', [PackController::class, 'filter']);
Route::get('/packs/filter/budget', [PackController::class, 'filterByBudget']);

// Avis publics
Route::get('/testimonials', [TestimonialController::class, 'index']);

// Health check
Route::get('/health', function () {
    return response()->json([
        'status' => 'OK',
        'timestamp' => now(),
        'api_version' => '1.0.0'
    ]);
});

// ==========================================
// ROUTES PROTÉGÉES (AVEC AUTHENTIFICATION)
// ==========================================
Route::middleware('auth:sanctum')->group(function () {
Route::get('/agent/pilgrims-stats', [ReservationController::class, 'getPilgrimsStatsByAgent']);
 Route::get('/agent/reservations', [ReservationController::class, 'getAgentReservations']);
 Route::get('/reservations/confirmed', [ReservationController::class, 'getConfirmedReservations']);
 Route::get('/reservations/{id}/agent', [ReservationController::class, 'getAgentByReservation']);
 // Récupérer l'agent d'une réservation
Route::get('/reservations/{id}/agent', [ReservationController::class, 'getAgentForReservation']);

// Récupérer l'agent d'une demande personnalisée
Route::get('/demandes/{id}/agent', [DemandePersonnaliseeController::class, 'getAgentForDemande']);
 // ============ AUTHENTIFICATION ============
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
 Route::post('/reservations/{id}/request-payment', [StripePaymentController::class, 'requestPaymentLink']);
    // Groupes
Route::prefix('groupes')->group(function () {
    Route::get('/', [GroupeController::class, 'index']);
    Route::post('/', [GroupeController::class, 'store']);
    Route::get('/{id}', [GroupeController::class, 'show']);
    Route::put('/{id}', [GroupeController::class, 'update']);
    Route::delete('/{id}', [GroupeController::class, 'destroy']);
    Route::post('/{id}/add-reservation', [GroupeController::class, 'addReservation']);
    Route::delete('/{id}/remove-reservation/{reservationId}', [GroupeController::class, 'removeReservation']);
});

    // ============ GESTION DE COMPTE ============
    Route::delete('/user/delete', [UserController::class, 'deleteAccount']);
    Route::put('/user/update', [UserController::class, 'updateProfile']);

    // ============ GESTION DU PROFIL AGENT ============
    Route::prefix('agent')->group(function () {
        Route::get('/profile', [AgentProfileController::class, 'getProfile']);
        Route::put('/profile', [AgentProfileController::class, 'updateProfile']);
        Route::post('/avatar', [AgentProfileController::class, 'updateAvatar']);
        Route::post('/change-password', [AgentProfileController::class, 'changePassword']);
    });

    // ============ MESSAGES ============
    Route::prefix('messages')->group(function () {
        Route::post('/send', [MessageController::class, 'send']);
        Route::get('/', [MessageController::class, 'getMessages']);
        Route::get('/conversations', [MessageController::class, 'getConversations']);
        Route::get('/conversation/{userId}', [MessageController::class, 'getConversation']);
        Route::get('/unread-count', [MessageController::class, 'getUnreadCount']);
    });

    // ============ AVIS / TESTIMONIALS ============
    Route::prefix('testimonials')->group(function () {
        Route::get('/my-testimonials', [TestimonialController::class, 'myTestimonials']);
        Route::post('/', [TestimonialController::class, 'store']);
        Route::put('/{id}', [TestimonialController::class, 'update']);
        Route::delete('/{id}', [TestimonialController::class, 'destroy']);
    });

    // ============ PACKS ============
    Route::prefix('packs')->group(function () {
        Route::get('/', [PackController::class, 'index']);
        Route::post('/', [PackController::class, 'store']);
        Route::get('/{id}', [PackController::class, 'show']);
        Route::put('/{id}', [PackController::class, 'update']);
        Route::delete('/{id}', [PackController::class, 'destroy']);
    });

    // ============ NOTIFICATIONS ============
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('/', [NotificationController::class, 'store']);
        Route::put('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::put('/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::get('/conversation/{otherUserId}/{otherType}', [NotificationController::class, 'getConversation']);
        Route::post('/request-documents/{reservationId}', [NotificationController::class, 'requestMissingDocuments']);
        Route::get('/my-agent', [NotificationController::class, 'getMyAgent']);
        Route::get('/pilgrims-with-notifications', [NotificationController::class, 'pilgrimsWithNotifications']);
        Route::post('/reservation-confirmation/{reservationId}', [NotificationController::class, 'sendReservationConfirmation']);
        Route::post('/groupe-details/{reservationId}', [NotificationController::class, 'sendGroupeDetails']);
        Route::post('/payment-reminder/{reservationId}', [NotificationController::class, 'sendPaymentReminder']);
    });

    // ============ RÉSERVATIONS ============
    Route::prefix('reservations')->group(function () {
        Route::get('/', [ReservationController::class, 'index']);
        Route::get('/pending', [ReservationController::class, 'getPendingReservations']);
        Route::post('/', [ReservationController::class, 'store']);
        Route::post('/personnalisee', [ReservationController::class, 'storePersonnalisee']);
        Route::get('/statistiques', [ReservationController::class, 'statistiques']);
        Route::post('/check-disponibilite', [ReservationController::class, 'checkDisponibilite']);
        Route::get('/user/{userId}', [ReservationController::class, 'getUserReservations']);
        Route::get('/unified', [ReservationController::class, 'getAllUnifiedReservations']);
        Route::get('/{id}', [ReservationController::class, 'show']);
        Route::put('/{id}', [ReservationController::class, 'update']);
        Route::post('/{id}/process', [ReservationController::class, 'processReservation']);
        Route::post('/{id}/documents/request', [ReservationController::class, 'requestMissingDocuments']);
        Route::patch('/{id}/annuler', [ReservationController::class, 'annuler']);
        Route::delete('/{id}', [ReservationController::class, 'destroy']);
    });

    // ============ DOCUMENTS ============
    Route::prefix('documents')->group(function () {
        // Réservations standard
        Route::get('/reservation/{reservationId}', [DocumentController::class, 'getReservationDocuments']);
        Route::get('/reservation/{reservationId}/{documentType}', [DocumentController::class, 'getReservationDocument']);
        Route::post('/upload/reservation/{reservationId}', [DocumentController::class, 'uploadReservationDocument']);
        Route::get('/download/reservation/{documentId}', [DocumentController::class, 'downloadReservationDocument']);
        Route::get('/open/reservation/{documentId}', [DocumentController::class, 'openReservationDocument']);

        // Demandes personnalisées
        Route::get('/demande/{demandeId}', [DocumentController::class, 'getDemandeDocuments']);
        Route::get('/demande/{demandeId}/{documentType}', [DocumentController::class, 'getDemandeDocument']);
        Route::post('/upload/demande/{demandeId}', [DocumentController::class, 'uploadDemandeDocument']);
        Route::get('/download/demande/{documentId}', [DocumentController::class, 'downloadDemandeDocument']);
        Route::get('/open/demande/{documentId}', [DocumentController::class, 'openDemandeDocument']);

        // Routes génériques
        Route::get('/open/{documentId}', [DocumentController::class, 'openDocument']);
        Route::get('/download/{documentId}', [DocumentController::class, 'downloadDocument']);
        Route::get('/check/{reservationId}', [DocumentController::class, 'checkRequiredDocuments']);
    });

    // ============ STATISTIQUES ============
    Route::get('/agent/pilgrims-stats', [ReservationController::class, 'getPilgrimsStatsByAgent']);

    // ============ DEMANDES PERSONNALISÉES ============
    // ⚠️ IMPORTANT: Les routes avec des chaînes fixes doivent être AVANT les routes avec paramètres {id}
    Route::prefix('demandes-personnalisees')->group(function () {
        // Routes avec chaînes fixes (doivent être en premier)
        Route::get('/mes-demandes', [DemandePersonnaliseeController::class, 'getMesDemandes']);
        Route::get('/agent', [DemandePersonnaliseeController::class, 'getAgentDemandes']);
        Route::get('/statut/{statut}', [DemandePersonnaliseeController::class, 'getByStatut']);
        Route::get('/recent', [DemandePersonnaliseeController::class, 'getRecent']);
        Route::get('/stats', [DemandePersonnaliseeController::class, 'getStats']);

        // Routes CRUD standard
        Route::get('/', [DemandePersonnaliseeController::class, 'index']);
        Route::post('/', [DemandePersonnaliseeController::class, 'store']);

        // Routes avec paramètres {id} (doivent être après les routes fixes)
        Route::get('/{id}', [DemandePersonnaliseeController::class, 'show']);
        Route::put('/{id}', [DemandePersonnaliseeController::class, 'update']);
        Route::post('/{id}/process', [DemandePersonnaliseeController::class, 'processDemande']);
        Route::post('/{id}/documents/request', [DemandePersonnaliseeController::class, 'requestDocuments']);
        Route::delete('/{id}', [DemandePersonnaliseeController::class, 'destroy']);
    });
});

// ==========================================
// ROUTES ADMIN
// ==========================================
Route::middleware(['auth:sanctum'])->prefix('admin')->group(function () {
    Route::get('/agents/pending', [AgentManagementController::class, 'pendingAgents']);
    Route::get('/agents/all', [AgentManagementController::class, 'allAgents']);
    Route::get('/agents/stats', [AgentManagementController::class, 'stats']);
    Route::get('/agents/{id}', [AgentManagementController::class, 'agentDetails']);
    Route::post('/agents/{id}/verify', [AgentManagementController::class, 'verifyAgent']);
    Route::delete('/agents/{id}/reject', [AgentManagementController::class, 'rejectAgent']);
});
