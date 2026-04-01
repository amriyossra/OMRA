<?php
// app/Http/Controllers/ReservationController.php

namespace App\Http\Controllers;

use App\Models\Reservation;
use App\Models\Pack;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\Groupe;

class ReservationController extends Controller
{
    /**
     * Affiche toutes les réservations selon le rôle de l'utilisateur
     */
    public function index()
    {
        try {
            $user = Auth::user();

            if ($user->role === 'agent') {
                $reservations = Reservation::whereHas('pack', function($query) use ($user) {
                    $query->where('user_id', $user->id);
                })->with(['pack', 'user'])->orderBy('created_at', 'desc')->get();
            } elseif ($user->role === 'admin') {
                $reservations = Reservation::with(['pack', 'user'])->orderBy('created_at', 'desc')->get();
            } else {
                $reservations = Reservation::where('user_id', $user->id)
                    ->with('pack')
                    ->orderBy('created_at', 'desc')
                    ->get();
            }

            return response()->json([
                'success' => true,
                'data' => $reservations,
                'count' => $reservations->count()
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur dans index(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations',
                'error' => $e->getMessage()
            ], 500);
        }
    }
/**
 * Récupère les réservations confirmées de l'agent
 */
public function getConfirmedReservations()
{
    $user = Auth::user();
    if (!in_array($user->role, ['agent', 'admin'])) {
        return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
    }

    $reservations = Reservation::whereHas('pack', function($q) use ($user) {
        $q->where('user_id', $user->id);
    })
    ->where('statut', 'confirmee')
    ->with(['pack', 'user'])
    ->orderBy('created_at', 'desc')
    ->get();

    return response()->json([
        'success' => true,
        'data' => $reservations->map(function($reservation) {
            return [
                'id' => $reservation->id,
                'user_id' => $reservation->user_id,
                'pack_id' => $reservation->pack_id,
                'client_name' => $reservation->prenom . ' ' . $reservation->nom,
                'client_email' => $reservation->email,
                'telephone' => $reservation->telephone,
                'status' => $reservation->statut,
                'created_at' => $reservation->created_at,
                'date_depart' => $reservation->date_depart,
                'prix_total' => $reservation->prix_total,
                'acompte' => $reservation->acompte,
                'mode_paiement' => $reservation->mode_paiement,
                'notes' => $reservation->notes_pelerin,
                'passeport_numero' => $reservation->passeport_numero,
                'visa' => $reservation->visa,
                'assurance' => $reservation->assurance,
                'transport_local' => $reservation->transport_local,
                'guide_prive' => $reservation->guide_prive,
                'demandes_speciales' => $reservation->demandes_speciales,
                'nombre_personnes' => $reservation->nombre_personnes,
                'nombre_chambres' => $reservation->nombre_chambres,
                'type_chambre' => $reservation->type_chambre,
                'group_id' => $reservation->group_id,
                'regime_alimentaire' => $reservation->regime_alimentaire,
                'probleme_sante' => $reservation->probleme_sante,
                'informations_medicales' => $reservation->informations_medicales,
                'payment_status' => $reservation->payment_status,
            ];
        })
    ]);
}
    /**
     * Créer une réservation simple (depuis un pack)
     */
    public function store(Request $request)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'pack_id' => 'required|exists:packs,id',
                'group_id' => 'nullable|exists:groupes,id', // <-- AJOUT
                'nom' => 'required|string|max:255',
                'prenom' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'telephone' => 'required|string|max:20',
                'date_naissance' => 'nullable|date',
                'lieu_naissance' => 'nullable|string|max:255',
                'nationalite' => 'nullable|string|max:255',
                'passeport_numero' => 'nullable|string|max:50',
                'passeport_expiration' => 'nullable|date',
                'adresse' => 'nullable|string|max:255',
                'code_postal' => 'nullable|string|max:10',
                'ville' => 'nullable|string|max:255',
                'pays' => 'nullable|string|max:255',
                'nombre_personnes' => 'required|integer|min:1',
                'nombre_chambres' => 'required|integer|min:1',
                'type_chambre' => 'required|string|in:simple,double,triple,quadruple,suite',
                'assurance' => 'boolean',
                'visa' => 'boolean',
                'transport_local' => 'boolean',
                'guide_prive' => 'boolean',
                'regime_alimentaire' => 'nullable|string|in:normal,vegetarien,sans_gluten,diabetique,autre',
                'regime_alimentaire_autre' => 'nullable|string|max:255',
                'probleme_sante' => 'boolean',
                'informations_medicales' => 'nullable|string',
                'prix_total' => 'required|numeric|min:0',
                'acompte' => 'nullable|numeric|min:0',
                'mode_paiement' => 'nullable|string|in:especes,carte,virement',
                'notes_pelerin' => 'nullable|string',
                'statut_paiement' => 'nullable|string|in:en_attente,partiel,paye',
                'statut' => 'nullable|string|in:en_attente,confirmee,en_cours,terminee,annulee',
                'date_depart' => 'nullable|date',
                'date_retour' => 'nullable|date',
                'ville_depart' => 'nullable|string|max:255',
                'code_reservation' => 'nullable|string|unique:reservations,code_reservation'
            ]);

            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            $validated['user_id'] = $user->id;
            $validated['statut'] = $validated['statut'] ?? 'en_attente';
            $validated['statut_paiement'] = $validated['statut_paiement'] ?? 'en_attente';

            // Générer un code de réservation si non fourni
            if (!isset($validated['code_reservation']) || empty($validated['code_reservation'])) {
                $validated['code_reservation'] = Reservation::generateUniqueCode();
            }

            $reservation = Reservation::create($validated);

            // Si un groupe a été choisi, mettre à jour son statut si complet
            if ($reservation->group_id) {
                $groupe = Groupe::find($reservation->group_id);
                if ($groupe && $groupe->isFull()) {
                    $groupe->statut = 'complet';
                    $groupe->save();
                }
            }

            // Envoyer une notification à l'agent
            $pack = Pack::find($validated['pack_id']);
            if ($pack && $pack->user_id) {
                Notification::create([
                    'sender_id' => $user->id,
                    'sender_type' => 'user',
                    'receiver_id' => $pack->user_id,
                    'receiver_type' => 'agent',
                    'type' => 'nouvelle_reservation',
                    'message' => "Nouvelle réservation pour le pack '{$pack->titre}' par {$validated['prenom']} {$validated['nom']}",
                    'metadata' => json_encode([
                        'reservation_id' => $reservation->id,
                        'pack_id' => $pack->id,
                        'reservation_code' => $reservation->code_reservation
                    ]),
                    'is_read' => false
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Réservation créée avec succès',
                'data' => $reservation->getDetailsArray()
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Erreur validation store(): ' . json_encode($e->errors()));
            return response()->json([
                'success' => false,
                'message' => 'Erreurs de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erreur dans store(): ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la réservation: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupère les réservations d'un utilisateur
     */
    public function getUserReservations($userId)
{
    try {
        $user = Auth::user();

        if ($user->id != $userId && $user->role !== 'agent' && $user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Non autorisé'
            ], 403);
        }

        $reservations = Reservation::with(['pack', 'user'])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $reservations->map(function($reservation) {
                return [
                    'id' => $reservation->id,
                    'code_reservation' => $reservation->code_reservation,
                    'statut' => $reservation->statut,
                    'statut_libelle' => $reservation->statut_libelle,
                    'statut_paiement' => $reservation->statut_paiement,
                    'statut_paiement_libelle' => $reservation->statut_paiement_libelle,
                    'date_depart' => $reservation->date_depart,
                    'date_retour' => $reservation->date_retour,
                    'ville_depart' => $reservation->ville_depart,
                    'nombre_personnes' => $reservation->nombre_personnes, // <-- AJOUT
                    'prix_total' => $reservation->prix_total,
                    'acompte' => $reservation->acompte,
                    'montant_restant' => $reservation->montant_restant,
                    'mode_paiement' => $reservation->mode_paiement,
                    'pack' => $reservation->pack ? [
                        'id' => $reservation->pack->id,
                        'titre' => $reservation->pack->titre,
                        'prix' => $reservation->pack->prix
                    ] : null,
                    'numero_vol_depart' => $reservation->numero_vol_depart,
                    'heure_depart' => $reservation->heure_depart,
                    'terminal_depart' => $reservation->terminal_depart,
                    'lieu_rendez_vous' => $reservation->lieu_rendez_vous,
                    'heure_rendez_vous' => $reservation->heure_rendez_vous,
                    'payment_status' => $reservation->payment_status,
                ];
            })
        ]);

    } catch (\Exception $e) {
        Log::error('Erreur dans getUserReservations(): ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des réservations',
            'error' => $e->getMessage()
        ], 500);
    }
} public function getAgentByReservation($id)
{
    try {
        $reservation = Reservation::with('pack.user')->findOrFail($id);

        // Vérifier que l'utilisateur connecté est le pèlerin propriétaire ou un agent/admin
        $user = Auth::user();
        if ($user->id != $reservation->user_id && !in_array($user->role, ['agent', 'admin'])) {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        if ($reservation->pack && $reservation->pack->user) {
            $agent = $reservation->pack->user;
            return response()->json([
                'success' => true,
                'agent_id' => $agent->id,
                'agent_name' => $agent->prenom . ' ' . $agent->nom
            ]);
        }

        return response()->json(['success' => false, 'message' => 'Aucun agent trouvé pour cette réservation'], 404);

    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
}
public function getAgentForReservation($id)
{
    try {
        $reservation = Reservation::findOrFail($id);
        $pack = $reservation->pack;
        if ($pack && $pack->user_id) {
            return response()->json(['success' => true, 'agent_id' => $pack->user_id]);
        }
        return response()->json(['success' => false, 'message' => 'Agent non trouvé']);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()]);
    }
}
public function getAgentForDemande($id)
{
    try {
        $demande = DemandePersonnalisee::findOrFail($id);
        // Chercher la notification de type 'documents_requis' liée à cette demande
        $notification = \App\Models\Notification::where('type', 'documents_requis')
            ->where('metadata->demande_id', $id)
            ->first();
        if ($notification && $notification->sender_id) {
            return response()->json(['success' => true, 'agent_id' => $notification->sender_id]);
        }
        return response()->json(['success' => false, 'message' => 'Agent non trouvé']);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()]);
    }
}

    /**
     * Récupère les réservations en attente (pour l'agent)
     */
    public function getPendingReservations()
    {
        try {
            $user = Auth::user();

            if ($user->role !== 'agent' && $user->role !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $query = Reservation::where('statut', 'en_attente')
                ->with(['pack', 'user'])
                ->orderBy('created_at', 'desc');

            if ($user->role === 'agent') {
                $query->whereHas('pack', function($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            $reservations = $query->get();

            return response()->json([
                'success' => true,
                'data' => $reservations->map(function($reservation) {
                    return [
                        'id' => $reservation->id,
                        'user_id' => $reservation->user_id,
                        'pack_id' => $reservation->pack_id,
                        'client_name' => $reservation->prenom . ' ' . $reservation->nom,
                        'client_email' => $reservation->email,
                        'telephone' => $reservation->telephone,
                        'status' => $reservation->statut,
                        'created_at' => $reservation->created_at,
                        'date_depart' => $reservation->date_depart,
                        'date_retour' => $reservation->date_retour,
                        'prix_total' => $reservation->prix_total,
                        'acompte' => $reservation->acompte,
                        'mode_paiement' => $reservation->mode_paiement,
                        'notes' => $reservation->notes_pelerin,
                        'passeport_numero' => $reservation->passeport_numero,
                        'visa' => $reservation->visa,
                        'assurance' => $reservation->assurance,
                        'transport_local' => $reservation->transport_local,
                        'guide_prive' => $reservation->guide_prive,
                        'demandes_speciales' => $reservation->demandes_speciales,
                        'nombre_personnes' => $reservation->nombre_personnes,
                        'nombre_chambres' => $reservation->nombre_chambres,
                        'type_chambre' => $reservation->type_chambre,
                         'group_id' => $reservation->group_id,
                        'regime_alimentaire' => $reservation->regime_alimentaire,
                        'probleme_sante' => $reservation->probleme_sante,
                        'informations_medicales' => $reservation->informations_medicales
                    ];
                }),
                'count' => $reservations->count()
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans getPendingReservations(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des réservations en attente',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Affiche une réservation spécifique
     */
    public function show($id)
    {
        try {
            $reservation = Reservation::with(['pack', 'user', 'documents'])->findOrFail($id);

            $user = Auth::user();
            if ($user->role !== 'agent' && $user->role !== 'admin' && $reservation->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $reservation->getDetailsArray()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Réservation non trouvée'
            ], 404);
        }
    }

    /**
     * Met à jour une réservation
     */
    public function update(Request $request, $id)
    {
        try {
            $reservation = Reservation::findOrFail($id);
            $user = Auth::user();

            if ($user->role !== 'agent' && $user->role !== 'admin' && $reservation->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'statut' => 'sometimes|in:en_attente,confirmee,en_cours,terminee,annulee',
                'notes_agent' => 'nullable|string',
                'notes_pelerin' => 'nullable|string',
                'numero_vol_depart' => 'nullable|string',
                'numero_vol_retour' => 'nullable|string',
                'heure_depart' => 'nullable|string',
                'heure_retour' => 'nullable|string',
                'terminal_depart' => 'nullable|string',
                'terminal_retour' => 'nullable|string',
                'lieu_rendez_vous' => 'nullable|string',
                'heure_rendez_vous' => 'nullable|string'
            ]);

            $reservation->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Réservation mise à jour',
                'data' => $reservation->getDetailsArray()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Traite une réservation (accepter/refuser)
     */
    public function processReservation(Request $request, $id)
    {
        try {
            DB::beginTransaction();

            $reservation = Reservation::findOrFail($id);
            $user = Auth::user();

            if ($user->role === 'agent' && $reservation->pack && $reservation->pack->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'statut' => 'required|in:confirmee,annulee',
                'motif' => 'nullable|string',
                'numero_vol_depart' => 'nullable|string',
                'numero_vol_retour' => 'nullable|string',
                'heure_depart' => 'nullable|string',
                'heure_retour' => 'nullable|string',
                'terminal_depart' => 'nullable|string',
                'terminal_retour' => 'nullable|string',
                'lieu_rendez_vous' => 'nullable|string',
                'heure_rendez_vous' => 'nullable|string'
            ]);

            $oldStatut = $reservation->statut;
            $reservation->statut = $validated['statut'];

            // Mettre à jour les détails du voyage
            if (isset($validated['numero_vol_depart'])) {
                $reservation->numero_vol_depart = $validated['numero_vol_depart'];
            }
            if (isset($validated['heure_depart'])) {
                $reservation->heure_depart = $validated['heure_depart'];
            }
            if (isset($validated['lieu_rendez_vous'])) {
                $reservation->lieu_rendez_vous = $validated['lieu_rendez_vous'];
            }
            if (isset($validated['heure_rendez_vous'])) {
                $reservation->heure_rendez_vous = $validated['heure_rendez_vous'];
            }

            if ($validated['statut'] === 'confirmee') {
                $reservation->date_confirmation = now();
                $statusMessage = 'confirmée';
                $notificationType = 'reservation_confirmee';
            } else {
                $reservation->date_annulation = now();
                $reservation->notes_agent = $validated['motif'] ?? null;
                $statusMessage = 'annulée';
                $notificationType = 'reservation_annulee';
            }

            $reservation->save();

            // Construire le message de notification
            $notificationMessage = "📢 Mise à jour de votre réservation #{$reservation->code_reservation}\n\n";
            $notificationMessage .= "Statut: " . ($validated['statut'] === 'confirmee' ? "✅ CONFIRMÉE" : "❌ ANNULÉE") . "\n";

            if ($validated['statut'] === 'confirmee') {
                $notificationMessage .= "\n📅 Départ: " . date('d/m/Y', strtotime($reservation->date_depart)) . "\n";
                $notificationMessage .= "📍 Ville de départ: {$reservation->ville_depart}\n";
                $notificationMessage .= "👥 Nombre de personnes: {$reservation->nombre_personnes}\n";
                $notificationMessage .= "💰 Montant total: " . number_format($reservation->prix_total, 0) . " TND\n";
                $notificationMessage .= "💵 Acompte versé: " . number_format($reservation->acompte, 0) . " TND\n";
                $notificationMessage .= "⏳ Reste à payer: " . number_format($reservation->montant_restant, 0) . " TND\n";

                if ($reservation->numero_vol_depart) {
                    $notificationMessage .= "\n✈️ Vol aller: {$reservation->numero_vol_depart}\n";
                    $notificationMessage .= "🕐 Heure départ: {$reservation->heure_depart}\n";
                }

                if ($reservation->lieu_rendez_vous) {
                    $notificationMessage .= "\n📍 Rendez-vous: {$reservation->lieu_rendez_vous}\n";
                    $notificationMessage .= "🕐 Heure: {$reservation->heure_rendez_vous}\n";
                }
            } else if (isset($validated['motif'])) {
                $notificationMessage .= "\nMotif: {$validated['motif']}\n";
            }

            $notificationMessage .= "\n📌 Pour plus de détails, consultez votre espace pèlerin.";

            Notification::create([
                'sender_id' => $user->id,
                'sender_type' => $user->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => $notificationType,
                'message' => $notificationMessage,
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'statut' => $validated['statut'],
                    'old_statut' => $oldStatut
                ]),
                'is_read' => false
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Réservation ' . $statusMessage,
                'data' => $reservation->getDetailsArray()
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erreur dans processReservation(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du traitement de la réservation: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Annuler une réservation
     */
    public function annuler(Request $request, $id)
    {
        try {
            $reservation = Reservation::findOrFail($id);
            $user = Auth::user();

            if ($reservation->user_id !== $user->id && $user->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'motif' => 'nullable|string'
            ]);

            $reservation->statut = 'annulee';
            $reservation->date_annulation = now();
            $reservation->notes_agent = $validated['motif'] ?? null;
            $reservation->save();

            Notification::create([
                'sender_id' => $user->id,
                'sender_type' => $user->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'reservation_annulee',
                'message' => "Votre réservation #{$reservation->code_reservation} a été annulée" . (isset($validated['motif']) ? " Motif: {$validated['motif']}" : ""),
                'metadata' => json_encode(['reservation_id' => $reservation->id]),
                'is_read' => false
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Réservation annulée',
                'data' => $reservation->getDetailsArray()
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans annuler(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'annulation: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Demander des documents manquants pour une réservation
     */
    public function requestMissingDocuments(Request $request, $id)
    {
        try {
            $reservation = Reservation::findOrFail($id);
            $user = Auth::user();

            if ($user->role !== 'agent' && $user->role !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'documents' => 'required|array',
                'documents.*' => 'string|in:passeport,photo,visa,certificat_medical,assurance'
            ]);

            $documentsNames = [
                'passeport' => 'Passeport',
                'photo' => "Photo d'identité",
                'visa' => 'Visa',
                'certificat_medical' => 'Certificat médical',
                'assurance' => "Attestation d'assurance"
            ];

            $documentsFr = [];
            foreach ($validated['documents'] as $doc) {
                $documentsFr[] = $documentsNames[$doc] ?? $doc;
            }
            $documentsListFr = implode(', ', $documentsFr);

            Notification::create([
                'sender_id' => $user->id,
                'sender_type' => $user->role,
                'receiver_id' => $reservation->user_id,
                'receiver_type' => 'user',
                'type' => 'documents_requis',
                'message' => "📄 Demande de documents pour votre réservation #{$reservation->code_reservation}\n\nDocuments requis: " . $documentsListFr . "\n\nVeuillez les télécharger depuis votre espace pèlerin.",
                'metadata' => json_encode([
                    'reservation_id' => $reservation->id,
                    'documents' => $validated['documents']
                ]),
                'is_read' => false
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Demande de documents envoyée au pèlerin'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans requestMissingDocuments(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la demande de documents: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une réservation
     */
    public function destroy($id)
    {
        try {
            $reservation = Reservation::findOrFail($id);
            $user = Auth::user();

            if ($user->role !== 'admin' && $reservation->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $reservation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Réservation supprimée'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression'
            ], 500);
        }
    }
    /**
 * Récupère les statistiques des pèlerins pour l'agent (total = réservations standard + demandes personnalisées)
 */
public function getPilgrimsStatsByAgent(Request $request)
{
    try {
        $user = Auth::user();

        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Non autorisé'
            ], 403);
        }

        // Récupérer les pèlerins des réservations standard
        $standardPilgrims = \App\Models\User::whereHas('reservations', function($query) use ($user) {
            $query->whereHas('pack', function($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        })->with(['reservations' => function($query) {
            $query->with('pack')->latest();
        }])->get();

        // Récupérer les pèlerins des demandes personnalisées
        $customPilgrims = \App\Models\User::whereHas('demandesPersonnalisees', function($query) use ($user) {
            // Pour admin, prendre toutes les demandes
            if (Auth::user()->role === 'admin') {
                // Toutes les demandes
            } else {
                // Pour agent, filtrer par ses pèlerins
                $pilgrimIds = \App\Models\Reservation::whereHas('pack', function($q) use ($user) {
                    $q->where('user_id', $user->id);
                })->pluck('user_id')->toArray();
                $query->whereIn('user_id', $pilgrimIds);
            }
        })->get();

        // Fusionner les deux listes (sans doublons)
        $allPilgrims = $standardPilgrims->merge($customPilgrims)->unique('id');

        // Calculer le total des pèlerins (addition des personnes dans chaque réservation)
        $totalPilgrims = 0;

        foreach ($allPilgrims as $pilgrim) {
            // Ajouter les personnes des réservations standard
            foreach ($pilgrim->reservations as $reservation) {
                $totalPilgrims += $reservation->nombre_personnes ?? 1;
            }
            // Ajouter les personnes des demandes personnalisées
            foreach ($pilgrim->demandesPersonnalisees as $demande) {
                $totalPilgrims += $demande->nombre_personnes ?? 1;
            }
        }

        // Calculer le revenu total (réservations standard seulement)
        $totalRevenu = \App\Models\Reservation::whereHas('pack', function($query) use ($user) {
            $query->where('user_id', $user->id);
        })->sum('prix_total');

        return response()->json([
            'success' => true,
            'total_pelerins' => $totalPilgrims,
            'total_revenu' => $totalRevenu,
            'pilgrims' => $allPilgrims->map(function($pilgrim) {
                return [
                    'id' => $pilgrim->id,
                    'prenom' => $pilgrim->prenom,
                    'nom' => $pilgrim->nom,
                    'email' => $pilgrim->email,
                    'telephone' => $pilgrim->telephone,
                    'reservations_count' => $pilgrim->reservations->count(),
                    'demandes_count' => $pilgrim->demandesPersonnalisees->count(),
                    'total_personnes' => $pilgrim->reservations->sum('nombre_personnes') + $pilgrim->demandesPersonnalisees->sum('nombre_personnes'),
                    'reservations' => $pilgrim->reservations->map(function($res) {
                        return [
                            'id' => $res->id,
                            'pack_titre' => $res->pack->titre ?? 'Pack inconnu',
                            'code' => $res->code_reservation,
                            'statut' => $res->statut,
                            'prix_total' => $res->prix_total,
                            'nombre_personnes' => $res->nombre_personnes
                        ];
                    }),
                    'demandes' => $pilgrim->demandesPersonnalisees->map(function($dem) {
                        return [
                            'id' => $dem->id,
                            'titre' => $dem->pack_titre ?? 'Demande personnalisée',
                            'code' => $dem->code_reservation,
                            'statut' => $dem->statut,
                            'prix_total' => $dem->prix_total,
                            'nombre_personnes' => $dem->nombre_personnes
                        ];
                    })
                ];
            })
        ]);
    } catch (\Exception $e) {
        Log::error('Erreur dans getPilgrimsStatsByAgent: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur: ' . $e->getMessage()
        ], 500);
    }
}
}
