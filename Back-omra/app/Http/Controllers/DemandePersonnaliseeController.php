<?php
// app/Http/Controllers/DemandePersonnaliseeController.php

namespace App\Http\Controllers;

use App\Models\DemandePersonnalisee;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class DemandePersonnaliseeController extends Controller
{
    /**
     * Récupère toutes les demandes personnalisées (pour agent/admin)
     * ou celles du pèlerin connecté
     */
    public function index()
    {
        try {
            $user = Auth::user();

            Log::info('DemandePersonnaliseeController@index - User ID: ' . ($user ? $user->id : 'null'));
            Log::info('User role: ' . ($user ? $user->role : 'null'));

            if (in_array($user->role, ['agent', 'admin'])) {
                $demandes = DemandePersonnalisee::with('user')
                    ->orderBy('created_at', 'desc')
                    ->get();
                Log::info('Nombre de demandes pour agent/admin: ' . $demandes->count());
            } else {
                $demandes = DemandePersonnalisee::where('user_id', $user->id)
                    ->orderBy('created_at', 'desc')
                    ->get();
                Log::info('Nombre de demandes pour pèlerin: ' . $demandes->count());
            }

            return response()->json([
                'success' => true,
                'data' => $demandes,
                'count' => $demandes->count()
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans index(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des demandes',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupère les demandes personnalisées pour l'agent connecté
     */
    /**
 * Récupère les demandes personnalisées pour l'agent connecté
 */
/**
 * Récupère les demandes personnalisées pour l'agent connecté
 */
public function getAgentDemandes()
{
    try {
        $user = Auth::user();

        Log::info('getAgentDemandes - User:', ['id' => $user->id, 'role' => $user->role]);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Non autorisé. Seuls les agents peuvent voir cette liste.'
            ], 403);
        }

        // Récupérer les demandes avec les relations
        $demandes = DemandePersonnalisee::with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        Log::info('Nombre total de demandes: ' . $demandes->count());

        // Transformer les données pour l'affichage avec les bons formats
        $demandesFormatees = $demandes->map(function($demande) use ($user) {
            return [
                'id' => $demande->id,
                'user_id' => $demande->user_id,
                'nom' => $demande->nom ?? ($demande->user->nom ?? ''),
                'prenom' => $demande->prenom ?? ($demande->user->prenom ?? ''),
                'email' => $demande->email ?? ($demande->user->email ?? ''),
                'telephone' => $demande->telephone ?? ($demande->user->telephone ?? ''),
                'pack_titre' => $demande->pack_titre ?? 'Demande personnalisée',
                'pack_prix' => (float) ($demande->pack_prix ?? 0),
                'pack_duree' => (int) ($demande->pack_duree ?? 10),
                'prix_total' => (float) ($demande->prix_total ?? 0),
                'acompte' => (float) ($demande->acompte ?? 0),
                'mode_paiement' => $demande->mode_paiement ?? 'Non spécifié',
                'date_depart' => $demande->date_depart ? $demande->date_depart->format('Y-m-d') : null,
                'date_retour' => $demande->date_retour ? $demande->date_retour->format('Y-m-d') : null,
                'ville_depart' => $demande->ville_depart,
                'type_chambre' => $demande->type_chambre ?? 'Double',
                'nombre_personnes' => (int) ($demande->nombre_personnes ?? 1),
                'statut' => $demande->statut ?? 'en_attente',
                'created_at' => $demande->created_at ? $demande->created_at->format('Y-m-d H:i:s') : null,
                'demandes_speciales' => $demande->demandes_speciales,
                'notes_pelerin' => $demande->notes_pelerin,
                'code_reservation' => $demande->code_reservation,
                'hotel_makkah' => $demande->hotel_makkah,
                'hotel_medina' => $demande->hotel_medina,
                'assurance' => (bool) $demande->assurance,
                'visa' => (bool) $demande->visa,
                'transport_local' => (bool) $demande->transport_local,
                'guide_prive' => (bool) $demande->guide_prive,
                'repas_inclus' => (bool) $demande->repas_inclus,
                'zamzam' => (bool) $demande->zamzam,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $demandesFormatees,
            'count' => $demandesFormatees->count()
        ]);

    } catch (\Exception $e) {
        Log::error('Erreur dans getAgentDemandes(): ' . $e->getMessage());
        Log::error('Stack trace: ' . $e->getTraceAsString());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des demandes: ' . $e->getMessage()
        ], 500);
    }
}

    /**
     * Récupère les demandes du pèlerin connecté
     */
    public function getMesDemandes()
    {
        try {
            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            $demandes = DemandePersonnalisee::where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get();

            Log::info('Récupération demandes personnalisées', [
                'user_id' => $user->id,
                'count' => $demandes->count()
            ]);

            return response()->json([
                'success' => true,
                'data' => $demandes,
                'count' => $demandes->count()
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans getMesDemandes(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de vos demandes: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une demande personnalisée
     */
    public function store(Request $request)
    {
        try {
            Log::info('📝 Création demande personnalisée', $request->all());

            // Validation avec tous les champs optionnels
            $validated = $request->validate([
                'nom' => 'nullable|string|max:255',
                'prenom' => 'nullable|string|max:255',
                'email' => 'nullable|email|max:255',
                'telephone' => 'nullable|string|max:20',
                'nombre_personnes' => 'required|integer|min:1',
                'date_depart' => 'nullable|date',
                'date_retour' => 'nullable|date',
                'ville_depart' => 'nullable|string',
                'type_chambre' => 'nullable|string',
                'assurance' => 'boolean',
                'visa' => 'boolean',
                'transport_local' => 'boolean',
                'guide_prive' => 'boolean',
                'repas_inclus' => 'boolean',
                'zamzam' => 'boolean',
                'pack_titre' => 'nullable|string',
                'pack_prix' => 'nullable|numeric',
                'pack_duree' => 'nullable|integer',
                'prix_total' => 'nullable|numeric',
                'acompte' => 0,                         // Pas d’acompte pour Stripe
                'mode_paiement' => 'stripe',            // Forcé à Stripe
                'notes_pelerin' => 'nullable|string',
                'demandes_speciales' => 'nullable|string',
                'budget_min' => 'nullable|numeric',
                'budget_max' => 'nullable|numeric',
                'duree' => 'nullable|integer',
                // Champs optionnels pour éviter l'erreur
                'date_naissance' => 'nullable|date',
                'lieu_naissance' => 'nullable|string',
                'nationalite' => 'nullable|string',
                'passeport_numero' => 'nullable|string',
                'passeport_expiration' => 'nullable|date',
                'adresse' => 'nullable|string',
                'code_postal' => 'nullable|string',
                'ville' => 'nullable|string',
                'pays' => 'nullable|string',
                'regime_alimentaire' => 'nullable|string',
                'informations_medicales' => 'nullable|string',
                'nombre_chambres' => 'nullable|integer'
            ]);

            // Récupérer l'utilisateur connecté
            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            // Générer un code de réservation unique
            $codeReservation = 'DEM-' . time() . '-' . strtoupper(substr(md5(rand()), 0, 5));

            // Préparer les données avec des valeurs par défaut
            $data = [
                'user_id' => $user->id,
                'statut' => 'en_attente',
                'code_reservation' => $codeReservation,
                'nom' => $validated['nom'] ?? $user->nom,
                'prenom' => $validated['prenom'] ?? $user->prenom,
                'email' => $validated['email'] ?? $user->email,
                'telephone' => $validated['telephone'] ?? $user->telephone,
                'nombre_personnes' => $validated['nombre_personnes'],
                'date_depart' => $validated['date_depart'] ?? null,
                'date_retour' => $validated['date_retour'] ?? null,
                'ville_depart' => $validated['ville_depart'] ?? null,
                'type_chambre' => $validated['type_chambre'] ?? 'double',
                'assurance' => $validated['assurance'] ?? false,
                'visa' => $validated['visa'] ?? false,
                'transport_local' => $validated['transport_local'] ?? true,
                'guide_prive' => $validated['guide_prive'] ?? false,
                'repas_inclus' => $validated['repas_inclus'] ?? false,
                'zamzam' => $validated['zamzam'] ?? false,
                'pack_titre' => $validated['pack_titre'] ?? 'Demande personnalisée',
                'pack_prix' => $validated['pack_prix'] ?? 0,
                'pack_duree' => $validated['pack_duree'] ?? $validated['duree'] ?? 10,
                'prix_total' => $validated['prix_total'] ?? 0,
                'acompte' => $validated['acompte'] ?? 0,
                'mode_paiement' => $validated['mode_paiement'] ?? 'especes',
                'notes_pelerin' => $validated['notes_pelerin'] ?? null,
                'demandes_speciales' => $validated['demandes_speciales'] ?? null,
                'budget_min' => $validated['budget_min'] ?? null,
                'budget_max' => $validated['budget_max'] ?? null,
                'duree' => $validated['duree'] ?? null,
                // Champs optionnels avec valeurs par défaut
                'date_naissance' => $validated['date_naissance'] ?? null,
                'lieu_naissance' => $validated['lieu_naissance'] ?? null,
                'nationalite' => $validated['nationalite'] ?? 'Tunisienne',
                'passeport_numero' => $validated['passeport_numero'] ?? null,
                'passeport_expiration' => $validated['passeport_expiration'] ?? null,
                'adresse' => $validated['adresse'] ?? null,
                'code_postal' => $validated['code_postal'] ?? null,
                'ville' => $validated['ville'] ?? null,
                'pays' => $validated['pays'] ?? 'Tunisie',
                'regime_alimentaire' => $validated['regime_alimentaire'] ?? null,
                'informations_medicales' => $validated['informations_medicales'] ?? null,
                'nombre_chambres' => $validated['nombre_chambres'] ?? 1,
            ];

            $demande = DemandePersonnalisee::create($data);

            Log::info('✅ Demande personnalisée créée', [
                'id' => $demande->id,
                'user_id' => $demande->user_id,
                'code' => $demande->code_reservation
            ]);

            // Envoyer une notification à l'agent
            $this->sendNotificationToAgent($demande);

            return response()->json([
                'success' => true,
                'message' => 'Demande personnalisée envoyée avec succès',
                'data' => $demande
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('❌ Erreur validation demande personnalisée', $e->errors());
            return response()->json([
                'success' => false,
                'message' => 'Erreurs de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur dans store(): ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la demande: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Envoyer une notification à l'agent
     */
    private function sendNotificationToAgent($demande)
    {
        try {
            // Trouver un agent (ou l'agent associé)
            $agent = \App\Models\User::where('role', 'agent')->first();

            if ($agent) {
                Notification::create([
                    'sender_id' => $demande->user_id,
                    'sender_type' => 'user',
                    'receiver_id' => $agent->id,
                    'receiver_type' => 'agent',
                    'type' => 'nouvelle_demande',
                    'message' => "📝 Nouvelle demande personnalisée de {$demande->prenom} {$demande->nom}",
                    'metadata' => json_encode([
                        'demande_id' => $demande->id,
                        'code' => $demande->code_reservation
                    ]),
                    'is_read' => false
                ]);
                Log::info('📧 Notification envoyée à l\'agent', ['agent_id' => $agent->id]);
            }
        } catch (\Exception $e) {
            Log::error('Erreur envoi notification: ' . $e->getMessage());
        }
    }

    /**
     * Afficher une demande spécifique
     */
    public function show($id)
    {
        try {
            $demande = DemandePersonnalisee::with('user')->findOrFail($id);
            $user = Auth::user();

            if ($user->id !== $demande->user_id && !in_array($user->role, ['agent', 'admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            return response()->json([
                'success' => true,
                'data' => $demande
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans show(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Demande non trouvée',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Traiter une demande (accepter/refuser/convertir)
     */
 public function processDemande(Request $request, $id)
{
    try {
        $demande = DemandePersonnalisee::findOrFail($id);
        $user = Auth::user();

        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Non autorisé. Seuls les agents et admins peuvent traiter les demandes.'
            ], 403);
        }

        $validated = $request->validate([
            'statut' => 'required|in:traitee,refusee,convertie',
            'motif' => 'nullable|string'
        ]);

        $oldStatut = $demande->statut;
        $demande->statut = $validated['statut'];
        $demande->save();

        $statusMessage = '';
        $notificationType = 'demande_traitee';
        $notificationTitle = '';

        switch ($validated['statut']) {
            case 'traitee':
                $statusMessage = '✅ **Acceptée** - Votre demande est maintenant en cours de traitement';
                $notificationTitle = 'Demande acceptée';
                $notificationIcon = '✅';
                break;
            case 'convertie':
                $statusMessage = '🔄 **Convertie** - Votre demande a été convertie en réservation standard';
                $notificationTitle = 'Demande convertie';
                $notificationIcon = '🔄';
                break;
            case 'refusee':
                $statusMessage = '❌ **Refusée** - Votre demande n\'a pas pu être acceptée';
                $notificationTitle = 'Demande refusée';
                $notificationIcon = '❌';
                break;
        }

        $motifMessage = isset($validated['motif']) && $validated['motif']
            ? "\n\n**Motif:** " . $validated['motif']
            : '';

        // Créer le lien pour voir les détails de la demande
        $detailsUrl = url("/pelerin-dashboard?demande={$demande->id}");

        $notificationMessage = "{$notificationIcon} **{$notificationTitle}**\n\n" .
            "**Référence:** #{$demande->code_reservation}\n" .
            "**Statut:** {$statusMessage}{$motifMessage}\n\n" .
            "📌 **Pour voir les détails, cliquez ici:**\n" .
            "{$detailsUrl}\n\n" .
            "Merci de votre confiance.";

        Notification::create([
            'sender_id' => $user->id,
            'sender_type' => $user->role,
            'receiver_id' => $demande->user_id,
            'receiver_type' => 'user',
            'type' => $notificationType,
            'message' => $notificationMessage,
            'metadata' => json_encode([
                'demande_id' => $demande->id,
                'statut' => $validated['statut'],
                'old_statut' => $oldStatut,
                'details_url' => $detailsUrl
            ]),
            'is_read' => false
        ]);

        Log::info("Demande personnalisée {$demande->id} traitée: {$oldStatut} -> {$validated['statut']} par agent {$user->id}");

        return response()->json([
            'success' => true,
            'message' => 'Demande ' . ($validated['statut'] === 'traitee' ? 'acceptée' : ($validated['statut'] === 'convertie' ? 'convertie' : 'refusée')) . ' avec succès',
            'data' => $demande,
            'statut' => $validated['statut']
        ]);

    } catch (\Exception $e) {
        Log::error('Erreur dans processDemande(): ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors du traitement de la demande: ' . $e->getMessage(),
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * Mettre à jour une demande (statut ou notes)
     */
    public function update(Request $request, $id)
    {
        try {
            $demande = DemandePersonnalisee::findOrFail($id);
            $user = Auth::user();

            if (!in_array($user->role, ['agent', 'admin']) && $user->id !== $demande->user_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'statut' => 'sometimes|in:en_attente,traitee,convertie,refusee',
                'notes_pelerin' => 'nullable|string'
            ]);

            $demande->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Demande mise à jour avec succès',
                'data' => $demande
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans update(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Demander des documents manquants
     */
  public function requestDocuments(Request $request, $id)
{
    try {
        $demande = DemandePersonnalisee::findOrFail($id);
        $user = Auth::user();

        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Non autorisé. Seuls les agents et admins peuvent demander des documents.'
            ], 403);
        }

        $validated = $request->validate([
            'documents' => 'required|array',
            'documents.*' => 'string|in:passeport,photo,visa,certificat_medical,assurance'
        ]);

        $documentsNames = [
            'passeport' => '📄 Passeport',
            'photo' => "🖼️ Photo d'identité",
            'visa' => '🛂 Visa',
            'certificat_medical' => '🏥 Certificat médical',
            'assurance' => '🛡️ Attestation d\'assurance'
        ];

        $documentsFr = [];
        foreach ($validated['documents'] as $doc) {
            $documentsFr[] = $documentsNames[$doc] ?? $doc;
        }
        $documentsListFr = implode(', ', $documentsFr);

        // Créer l'URL pour uploader les documents
        $uploadUrl = url("/pelerin-dashboard?upload=true&demande={$demande->id}");

        $notificationMessage = "📎 **Demande de documents manquants**\n\n" .
            "**Référence:** #{$demande->code_reservation}\n\n" .
            "**Documents requis:**\n" .
            implode("\n", array_map(function($doc) { return "• {$doc}"; }, $documentsFr)) . "\n\n" .
            "🔗 **Pour télécharger vos documents, cliquez ici:**\n" .
            "{$uploadUrl}\n\n" .
            "⚠️ *Veuillez fournir ces documents dans les plus brefs délais pour le traitement de votre demande.*";

        $notification = Notification::create([
            'sender_id' => $user->id,
            'sender_type' => $user->role,
            'receiver_id' => $demande->user_id,
            'receiver_type' => 'user',
            'type' => 'documents_requis',
            'message' => $notificationMessage,
            'metadata' => json_encode([
                'demande_id' => $demande->id,
                'documents' => $validated['documents'],
                'upload_url' => $uploadUrl
            ]),
            'is_read' => false
        ]);

        Log::info("Demande de documents envoyée pour demande personnalisée {$demande->id} au pèlerin {$demande->user_id}");

        return response()->json([
            'success' => true,
            'message' => 'Demande de documents envoyée au pèlerin avec lien pour upload',
            'data' => $notification
        ]);

    } catch (\Exception $e) {
        Log::error('Erreur dans requestDocuments(): ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la demande de documents: ' . $e->getMessage(),
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * Ajouter une note
     */
    public function addNote(Request $request, $id)
    {
        try {
            $demande = DemandePersonnalisee::findOrFail($id);
            $user = Auth::user();

            if (!in_array($user->role, ['agent', 'admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $validated = $request->validate([
                'note' => 'required|string'
            ]);

            $currentNotes = $demande->notes_pelerin ?? '';
            $demande->notes_pelerin = $currentNotes . "\n[" . now() . "] " . $validated['note'];
            $demande->save();

            return response()->json([
                'success' => true,
                'message' => 'Note ajoutée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans addNote(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout de la note',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une demande
     */
    public function destroy($id)
    {
        try {
            $demande = DemandePersonnalisee::findOrFail($id);
            $user = Auth::user();

            if ($user->id !== $demande->user_id && !in_array($user->role, ['admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }

            $demande->delete();

            return response()->json([
                'success' => true,
                'message' => 'Demande supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur dans destroy(): ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les demandes par statut
     */
    public function getByStatut($statut)
    {
        try {
            $user = Auth::user();

            $query = DemandePersonnalisee::with('user');

            if (!in_array($user->role, ['agent', 'admin'])) {
                $query->where('user_id', $user->id);
            }

            $demandes = $query->where('statut', $statut)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $demandes,
                'count' => $demandes->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les demandes récentes
     */
    public function getRecent(Request $request)
    {
        try {
            $limit = $request->get('limit', 10);
            $user = Auth::user();

            $query = DemandePersonnalisee::with('user');

            if (!in_array($user->role, ['agent', 'admin'])) {
                $query->where('user_id', $user->id);
            }

            $demandes = $query->orderBy('created_at', 'desc')
                ->limit($limit)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $demandes,
                'count' => $demandes->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les statistiques des demandes
     */
    public function getStats()
    {
        try {
            $user = Auth::user();

            $query = DemandePersonnalisee::query();

            if (!in_array($user->role, ['agent', 'admin'])) {
                $query->where('user_id', $user->id);
            }

            $stats = [
                'total' => $query->count(),
                'en_attente' => (clone $query)->where('statut', 'en_attente')->count(),
                'traitee' => (clone $query)->where('statut', 'traitee')->count(),
                'convertie' => (clone $query)->where('statut', 'convertie')->count(),
                'refusee' => (clone $query)->where('statut', 'refusee')->count(),
            ];

            return response()->json([
                'success' => true,
                'stats' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}
