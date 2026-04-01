<?php

namespace App\Http\Controllers;

use App\Models\Groupe;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GroupeController extends Controller
{
    /**
     * Liste tous les groupes de l'agent connecté
     */
    public function index()
    {
        $user = Auth::user();
        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $groupes = Groupe::where('agent_id', $user->id)
            ->with(['pack', 'reservations.user'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $groupes->map(function ($groupe) {
                return [
                    'id' => $groupe->id,
                    'nom_groupe' => $groupe->nom_groupe,
                    'pack' => $groupe->pack,
                    'date_depart' => $groupe->date_depart,
                    'nb_max_pelerins' => $groupe->nb_max_pelerins,
                    'nb_pelerins_actuels' => $groupe->reservations->count(),
                    'statut' => $groupe->statut,
                    'reservations' => $groupe->reservations->map(function ($res) {
                        return [
                            'id' => $res->id,
                            'user' => $res->user,
                            'code_reservation' => $res->code_reservation,
                            'statut' => $res->statut,
                            'prix_total' => $res->prix_total,
                            'created_at' => $res->created_at,
                        ];
                    }),
                    'created_at' => $groupe->created_at,
                ];
            })
        ]);
    }

    /**
     * Crée un nouveau groupe
     */
    public function store(Request $request)
{
    try {
        $user = Auth::user();
        \Log::info('Création groupe - Utilisateur:', ['id' => $user->id, 'role' => $user->role]);

        if (!in_array($user->role, ['agent', 'admin'])) {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        \Log::info('Données reçues:', $request->all());

        $validated = $request->validate([
            'pack_id' => 'required|exists:packs,id',
            'nom_groupe' => 'required|string|max:255',
            'date_depart' => 'nullable|date',
            'nb_max_pelerins' => 'nullable|integer|min:1|max:100',
        ]);

        \Log::info('Validation OK', $validated);

        $groupe = Groupe::create([
            'agent_id' => $user->id,
            'pack_id' => $validated['pack_id'],
            'nom_groupe' => $validated['nom_groupe'],
            'date_depart' => $validated['date_depart'] ?? null,
            'nb_max_pelerins' => $validated['nb_max_pelerins'] ?? 20,
            'statut' => 'actif',
        ]);

        \Log::info('Groupe créé avec ID ' . $groupe->id);

        return response()->json([
            'success' => true,
            'message' => 'Groupe créé avec succès',
            'data' => $groupe,
        ], 201);
    } catch (\Exception $e) {
        \Log::error('Erreur création groupe: ' . $e->getMessage());
        \Log::error($e->getTraceAsString());
        return response()->json([
            'success' => false,
            'message' => 'Erreur: ' . $e->getMessage(),
        ], 500);
    }
}
    /**
     * Affiche les détails d'un groupe
     */
    public function show($id)
    {
        $user = Auth::user();
        $groupe = Groupe::with(['pack', 'reservations.user'])->findOrFail($id);

        if ($groupe->agent_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $groupe,
        ]);
    }

    /**
     * Met à jour un groupe
     */
    public function update(Request $request, $id)
    {
        $user = Auth::user();
        $groupe = Groupe::findOrFail($id);

        if ($groupe->agent_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'nom_groupe' => 'sometimes|string|max:255',
            'date_depart' => 'nullable|date',
            'nb_max_pelerins' => 'nullable|integer|min:1|max:100',
            'statut' => 'sometimes|in:actif,complet,ferme',
        ]);

        $groupe->update($validated);

        // Si le groupe est devenu complet, on peut mettre à jour le statut automatiquement
        if ($groupe->nb_pelerins_actuels >= $groupe->nb_max_pelerins && $groupe->statut !== 'complet') {
            $groupe->statut = 'complet';
            $groupe->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Groupe mis à jour',
            'data' => $groupe,
        ]);
    }

    /**
     * Supprime un groupe
     */
    public function destroy($id)
    {
        $user = Auth::user();
        $groupe = Groupe::findOrFail($id);

        if ($groupe->agent_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        // Optionnel : vérifier s'il y a des réservations avant suppression
        if ($groupe->reservations()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Impossible de supprimer un groupe qui contient des réservations. Veuillez d\'abord transférer ou annuler les réservations.'
            ], 400);
        }

        $groupe->delete();

        return response()->json([
            'success' => true,
            'message' => 'Groupe supprimé',
        ]);
    }

    /**
     * Ajoute une réservation existante à un groupe
     */
    public function addReservation(Request $request, $id)
    {
        $user = Auth::user();
        $groupe = Groupe::findOrFail($id);

        if ($groupe->agent_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'reservation_id' => 'required|exists:reservations,id',
        ]);

        $reservation = Reservation::findOrFail($validated['reservation_id']);

        // Vérifier que la réservation appartient bien à un pack de cet agent
        if ($reservation->pack->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Cette réservation ne vous appartient pas'], 403);
        }

        // Vérifier que le pack de la réservation correspond au pack du groupe
        if ($reservation->pack_id !== $groupe->pack_id) {
            return response()->json(['success' => false, 'message' => 'Le pack de la réservation ne correspond pas au pack du groupe'], 400);
        }

        // Vérifier la place
        if ($groupe->nb_pelerins_actuels >= $groupe->nb_max_pelerins) {
            return response()->json(['success' => false, 'message' => 'Le groupe est complet'], 400);
        }

        $reservation->group_id = $groupe->id;
        $reservation->save();

        // Mettre à jour le statut du groupe si complet
        if ($groupe->nb_pelerins_actuels >= $groupe->nb_max_pelerins) {
            $groupe->statut = 'complet';
            $groupe->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Réservation ajoutée au groupe',
            'data' => $reservation,
        ]);
    }

    /**
     * Retire une réservation d'un groupe
     */
    public function removeReservation($id, $reservationId)
    {
        $user = Auth::user();
        $groupe = Groupe::findOrFail($id);

        if ($groupe->agent_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $reservation = Reservation::findOrFail($reservationId);

        if ($reservation->group_id !== $groupe->id) {
            return response()->json(['success' => false, 'message' => 'Cette réservation n\'appartient pas à ce groupe'], 400);
        }

        $reservation->group_id = null;
        $reservation->save();

        // Mettre à jour le statut du groupe si complet et on retire une réservation
        if ($groupe->statut === 'complet' && $groupe->nb_pelerins_actuels < $groupe->nb_max_pelerins) {
            $groupe->statut = 'actif';
            $groupe->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Réservation retirée du groupe',
        ]);
    }
    /**
 * Récupère les groupes disponibles pour un pack (pour réservation)
 */
public function getGroupesDisponibles($packId)
{
    try {
        $groupes = Groupe::where('pack_id', $packId)
            ->whereIn('statut', ['actif', 'complet']) // les complets ne seront pas renvoyés car hasPlace() les exclut
            ->with('pack')
            ->get()
            ->filter(function ($groupe) {
                return $groupe->hasPlace(); // seulement ceux qui ont de la place
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => $groupes->map(function ($groupe) {
                return [
                    'id' => $groupe->id,
                    'nom_groupe' => $groupe->nom_groupe,
                    'nb_max_pelerins' => $groupe->nb_max_pelerins,
                    'nb_pelerins_actuels' => $groupe->nb_pelerins_actuels,
                    'places_restantes' => $groupe->nb_max_pelerins - $groupe->nb_pelerins_actuels,
                    'statut' => $groupe->statut,
                ];
            })
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des groupes',
        ], 500);
    }
}
}
