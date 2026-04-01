<?php
// app/Http/Controllers/NotificationController.php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\User;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class NotificationController extends Controller
{
    /**
     * Récupère toutes les notifications de l'utilisateur connecté
     */
    public function index(Request $request)
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }
            
            $query = Notification::where('receiver_id', $user->id)
                ->where('receiver_type', $user->role === 'agent' ? 'agent' : 'user')
                ->orderBy('created_at', 'desc');
            
            // Pagination optionnelle
            if ($request->has('limit')) {
                $notifications = $query->limit($request->limit)->get();
            } else {
                $notifications = $query->get();
            }
            
            // Charger les relations sender
            foreach ($notifications as $notification) {
                if ($notification->sender_id && $notification->sender_type) {
                    $notification->sender = $this->getSenderInfo($notification->sender_id, $notification->sender_type);
                }
            }
            
            return response()->json([
                'success' => true,
                'data' => $notifications,
                'count' => $notifications->count(),
                'unread_count' => Notification::where('receiver_id', $user->id)
                    ->where('receiver_type', $user->role === 'agent' ? 'agent' : 'user')
                    ->where('is_read', false)
                    ->count()
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur dans index(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des notifications',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupère le nombre de notifications non lues
     */
    public function unreadCount()
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }
            
            $count = Notification::where('receiver_id', $user->id)
                ->where('receiver_type', $user->role === 'agent' ? 'agent' : 'user')
                ->where('is_read', false)
                ->count();
            
            return response()->json([
                'success' => true,
                'count' => $count
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Crée une nouvelle notification
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'receiver_id' => 'required|integer',
                'receiver_type' => 'required|string|in:user,agent',
                'type' => 'required|string',
                'message' => 'required|string',
                'metadata' => 'nullable|array'
            ]);
            
            $user = Auth::user();
            
            $notification = Notification::create([
                'sender_id' => $user->id,
                'sender_type' => $user->role === 'agent' ? 'agent' : 'user',
                'receiver_id' => $validated['receiver_id'],
                'receiver_type' => $validated['receiver_type'],
                'type' => $validated['type'],
                'message' => $validated['message'],
                'metadata' => $validated['metadata'] ?? null,
                'is_read' => false
            ]);
            
            Log::info("Notification créée: {$notification->id} pour {$validated['receiver_type']} {$validated['receiver_id']}");
            
            return response()->json([
                'success' => true,
                'message' => 'Notification envoyée',
                'data' => $notification
            ], 201);
            
        } catch (\Exception $e) {
            Log::error('Erreur dans store(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'envoi de la notification',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Marque une notification comme lue
     */
    public function markAsRead($id)
    {
        try {
            $user = Auth::user();
            $notification = Notification::where('id', $id)
                ->where('receiver_id', $user->id)
                ->where('receiver_type', $user->role === 'agent' ? 'agent' : 'user')
                ->firstOrFail();
            
            $notification->markAsRead();
            
            return response()->json([
                'success' => true,
                'message' => 'Notification marquée comme lue'
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Marque toutes les notifications comme lues
     */
    public function markAllAsRead()
    {
        try {
            $user = Auth::user();
            
            Notification::where('receiver_id', $user->id)
                ->where('receiver_type', $user->role === 'agent' ? 'agent' : 'user')
                ->where('is_read', false)
                ->update([
                    'is_read' => true,
                    'read_at' => now()
                ]);
            
            return response()->json([
                'success' => true,
                'message' => 'Toutes les notifications ont été marquées comme lues'
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupère une conversation entre deux utilisateurs
     */
    public function getConversation($otherUserId, $otherType)
    {
        try {
            $user = Auth::user();
            $userType = $user->role === 'agent' ? 'agent' : 'user';
            
            $notifications = Notification::where(function($query) use ($user, $userType, $otherUserId, $otherType) {
                $query->where(function($q) use ($user, $userType, $otherUserId, $otherType) {
                    $q->where('sender_id', $user->id)
                      ->where('sender_type', $userType)
                      ->where('receiver_id', $otherUserId)
                      ->where('receiver_type', $otherType);
                })->orWhere(function($q) use ($user, $userType, $otherUserId, $otherType) {
                    $q->where('sender_id', $otherUserId)
                      ->where('sender_type', $otherType)
                      ->where('receiver_id', $user->id)
                      ->where('receiver_type', $userType);
                });
            })
            ->orderBy('created_at', 'asc')
            ->get();
            
            return response()->json([
                'success' => true,
                'data' => $notifications
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Demande des documents manquants pour une réservation
     */
    public function requestMissingDocuments(Request $request, $reservationId)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);
            $documents = $request->input('documents', []);
            
            $documentsNames = [
                'passeport' => 'Passeport',
                'photo' => "Photo d'identité",
                'visa' => 'Visa',
                'certificat_medical' => 'Certificat médical',
                'assurance' => "Attestation d'assurance"
            ];
            
            $documentsFr = [];
            foreach ($documents as $doc) {
                $documentsFr[] = $documentsNames[$doc] ?? $doc;
            }
            $documentsListFr = implode(', ', $documentsFr);
            
            $notification = Notification::create([
                'sender_id' => Auth::id(),
                'sender_type' => Auth::user()->role === 'agent' ? 'agent' : 'user',
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'documents_requis',
                'message' => "📄 Demande de documents pour votre réservation #{$reservation->code_reservation}\n\nDocuments requis: " . $documentsListFr . "\n\nVeuillez les télécharger depuis votre espace pèlerin.",
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'documents' => $documents
                ]),
                'is_read' => false
            ]);
            
            return response()->json([
                'success' => true,
                'message' => 'Demande de documents envoyée',
                'data' => $notification
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupère l'agent d'un pèlerin
     */
    public function getMyAgent()
    {
        try {
            $user = Auth::user();
            
            if ($user->role === 'agent') {
                return response()->json([
                    'success' => true,
                    'data' => null,
                    'message' => 'Vous êtes un agent'
                ]);
            }
            
            // Trouver l'agent via les réservations
            $reservation = Reservation::where('user_id', $user->id)
                ->with('pack.user')
                ->first();
            
            if ($reservation && $reservation->pack && $reservation->pack->user) {
                $agent = $reservation->pack->user;
                return response()->json([
                    'success' => true,
                    'data' => [
                        'id' => $agent->id,
                        'nom' => $agent->nom,
                        'prenom' => $agent->prenom,
                        'email' => $agent->email,
                        'telephone' => $agent->telephone
                    ]
                ]);
            }
            
            return response()->json([
                'success' => true,
                'data' => null,
                'message' => 'Aucun agent trouvé'
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Récupère les pèlerins avec leurs notifications non lues (pour agent)
     */
    public function pilgrimsWithNotifications()
    {
        try {
            $agent = Auth::user();
            
            if (!in_array($agent->role, ['agent', 'admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            // Récupérer tous les pèlerins qui ont réservé les packs de l'agent
            $pilgrims = User::where('role', 'pelerin')
                ->whereHas('reservations', function($query) use ($agent) {
                    $query->whereHas('pack', function($q) use ($agent) {
                        $q->where('user_id', $agent->id);
                    });
                })
                ->with(['reservations' => function($query) {
                    $query->with('pack')->latest();
                }])
                ->get();
            
            // Ajouter le nombre de notifications non lues pour chaque pèlerin
            foreach ($pilgrims as $pilgrim) {
                $pilgrim->unread_notifications_count = Notification::where('receiver_id', $pilgrim->id)
                    ->where('receiver_type', 'user')
                    ->where('is_read', false)
                    ->count();
            }
            
            return response()->json([
                'success' => true,
                'data' => $pilgrims
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
    
    /**
     * Envoie une notification de confirmation de réservation
     */
    public function sendReservationConfirmation($reservationId)
    {
        try {
            $reservation = Reservation::with(['pack', 'user'])->findOrFail($reservationId);
            
            $message = "✅ Votre réservation #{$reservation->code_reservation} a été CONFIRMÉE !\n\n";
            $message .= "📅 Départ: " . date('d/m/Y', strtotime($reservation->date_depart)) . "\n";
            $message .= "📍 Ville de départ: {$reservation->ville_depart}\n";
            $message .= "👥 Nombre de personnes: {$reservation->nombre_personnes}\n";
            $message .= "💰 Montant total: " . number_format($reservation->prix_total, 0) . " TND\n";
            $message .= "💵 Acompte versé: " . number_format($reservation->acompte, 0) . " TND\n";
            $message .= "⏳ Reste à payer: " . number_format($reservation->montant_restant, 0) . " TND\n\n";
            $message .= "📌 Les détails complets sont disponibles dans votre espace pèlerin.";
            
            Notification::create([
                'sender_id' => auth()->id(),
                'sender_type' => auth()->user()->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'reservation_confirmee',
                'message' => $message,
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'code_reservation' => $reservation->code_reservation,
                    'date_depart' => $reservation->date_depart,
                    'prix_total' => $reservation->prix_total,
                    'montant_restant' => $reservation->montant_restant
                ]),
                'is_read' => false
            ]);
            
            return response()->json(['success' => true]);
            
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Envoyer une notification de détails du groupe
     */
    public function sendGroupeDetails($reservationId)
    {
        try {
            $reservation = Reservation::with(['groupe', 'pack', 'user'])->findOrFail($reservationId);
            
            if (!$reservation->groupe) {
                return response()->json(['success' => false, 'message' => 'Groupe non trouvé'], 404);
            }
            
            $groupe = $reservation->groupe;
            
            $message = "🚌 Votre groupe pour l'Omra a été constitué !\n\n";
            $message .= "🏷️ Nom du groupe: {$groupe->nom_groupe}\n";
            $message .= "📅 Date de départ: " . date('d/m/Y', strtotime($groupe->date_depart)) . "\n";
            $message .= "📅 Date de retour: " . date('d/m/Y', strtotime($groupe->date_retour)) . "\n";
            
            if ($reservation->numero_vol_depart) {
                $message .= "✈️ Vol aller: {$reservation->numero_vol_depart}\n";
                $message .= "🕐 Heure départ: {$reservation->heure_depart}\n";
                $message .= "🏢 Terminal: {$reservation->terminal_depart}\n";
            }
            
            if ($reservation->lieu_rendez_vous) {
                $message .= "📍 Rendez-vous: {$reservation->lieu_rendez_vous}\n";
                $message .= "🕐 Heure: {$reservation->heure_rendez_vous}\n";
            }
            
            $message .= "\n👥 Pèlerins dans votre groupe: ";
            $message .= $groupe->nombre_personnes . " personnes\n";
            
            Notification::create([
                'sender_id' => auth()->id(),
                'sender_type' => auth()->user()->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'groupe_details',
                'message' => $message,
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'groupe_id' => $groupe->id,
                    'groupe_nom' => $groupe->nom_groupe
                ]),
                'is_read' => false
            ]);
            
            return response()->json(['success' => true]);
            
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Envoyer une notification de rappel de paiement
     */
    public function sendPaymentReminder($reservationId)
    {
        try {
            $reservation = Reservation::findOrFail($reservationId);
            
            $message = "💰 RAPPEL DE PAIEMENT\n\n";
            $message .= "Réservation #{$reservation->code_reservation}\n";
            $message .= "Montant restant: " . number_format($reservation->montant_restant, 0) . " TND\n";
            $message .= "Date limite: " . date('d/m/Y', strtotime($reservation->date_depart . ' -7 days')) . "\n\n";
            $message .= "Veuillez effectuer le paiement avant cette date pour confirmer votre place.";
            
            Notification::create([
                'sender_id' => auth()->id(),
                'sender_type' => auth()->user()->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'payment_reminder',
                'message' => $message,
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'montant_restant' => $reservation->montant_restant
                ]),
                'is_read' => false
            ]);
            
            return response()->json(['success' => true]);
            
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
    
    /**
     * Récupère les informations de l'expéditeur
     */
    private function getSenderInfo($senderId, $senderType)
    {
        if ($senderType === 'agent' || $senderType === 'user') {
            $user = User::find($senderId);
            if ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->prenom . ' ' . $user->nom,
                    'email' => $user->email,
                    'role' => $user->role
                ];
            }
        }
        return null;
    }
}