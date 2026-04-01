<?php

namespace App\Http\Controllers;

use App\Models\Pack;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PackController extends Controller
{
    /**
     * Affiche tous les packs (pour agent)
     */
    public function index()
    {
        $user = Auth::user();
        
        if ($user->role === 'agent') {
            $packs = Pack::where('user_id', $user->id)
                        ->orderBy('created_at', 'desc')
                        ->get();
        } elseif ($user->role === 'admin') {
            $packs = Pack::with('user')->orderBy('created_at', 'desc')->get();
        } else {
            // Pour les pèlerins, uniquement les packs disponibles
            $packs = Pack::where('disponible', true)
                        ->orderBy('prix', 'asc')
                        ->get();
        }
        
        return response()->json([
            'success' => true,
            'data' => $packs,
            'count' => $packs->count()
        ]);
    }

    /**
     * Affiche les packs publics (pour les pèlerins)
     * Cette méthode est appelée par la route /packs/public
     */
    public function public()
    {
        try {
            // Récupérer tous les packs disponibles créés par les agents
            $packs = Pack::where('disponible', true)
                        ->with('user')
                        ->orderBy('prix', 'asc')
                        ->orderBy('created_at', 'desc')
                        ->get();
            
            // Si aucun pack n'existe en base, retourner les packs de démonstration
            if ($packs->isEmpty()) {
                return response()->json([
                    'success' => true,
                    'data' => $this->getDemoPacks(),
                    'count' => 4,
                    'is_demo' => true,
                    'message' => 'Aucun pack disponible pour le moment. Voici des packs de démonstration.'
                ]);
            }
            
            // Transformer les données pour le frontend
            $packsData = $packs->map(function($pack) {
                return [
                    'id' => $pack->id,
                    'titre' => $pack->titre,
                    'description' => $pack->description,
                    'prix' => (float) $pack->prix,
                    'duree' => $pack->duree,
                    'hotel' => $pack->hotel,
                    'transport' => $pack->transport,
                    'services' => $pack->services,
                    'category' => $pack->category,
                    'disponible' => (bool) $pack->disponible,
                    'hotel_makkah' => $pack->hotel_makkah,
                    'hotel_medina' => $pack->hotel_medina,
                    'type_chambre' => $pack->type_chambre,
                    'vue' => $pack->vue,
                    'chambres_communicantes' => (bool) $pack->chambres_communicantes,
                    'assurance' => (bool) $pack->assurance,
                    'visa' => (bool) $pack->visa,
                    'transport_local' => (bool) $pack->transport_local,
                    'guide_prive' => (bool) $pack->guide_prive,
                    'repas_inclus' => (bool) $pack->repas_inclus,
                    'zamzam' => (bool) $pack->zamzam,
                    'sim_card' => (bool) $pack->sim_card,
                    'accompagnateur' => (bool) $pack->accompagnateur,
                    'visites' => (bool) $pack->visites,
                    'created_at' => $pack->created_at,
                    'agent_nom' => $pack->user ? $pack->user->nom : 'OmraTravel',
                    'agent_agence' => $pack->user && $pack->user->role === 'agent' ? $pack->user->agence : null
                ];
            });
            
            return response()->json([
                'success' => true,
                'data' => $packsData,
                'count' => $packsData->count(),
                'is_demo' => false,
                'message' => $packsData->count() . ' pack(s) disponible(s)'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur dans public packs: ' . $e->getMessage());
            
            return response()->json([
                'success' => true,
                'data' => $this->getDemoPacks(),
                'count' => 4,
                'is_demo' => true,
                'message' => 'Erreur technique, affichage des packs de démonstration',
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Filtre les packs selon les critères (pour les pèlerins)
     */
    public function filter(Request $request)
    {
        try {
            $query = Pack::where('disponible', true);
            
            // Filtrer par durée (tolérance ±2 jours)
            if ($request->has('duree') && $request->duree) {
                $duree = (int) $request->duree;
                $query->whereBetween('duree', [$duree - 2, $duree + 2]);
            }
            
            // Filtrer par budget minimum
            if ($request->has('budget_min') && $request->budget_min) {
                $query->where('prix', '>=', (float) $request->budget_min);
            }
            
            // Filtrer par budget maximum
            if ($request->has('budget_max') && $request->budget_max) {
                $query->where('prix', '<=', (float) $request->budget_max);
            }
            
            // Filtrer par catégorie d'hôtel à La Mecque
            if ($request->has('hotel_makkah') && $request->hotel_makkah) {
                $query->where('hotel_makkah', $request->hotel_makkah);
            }
            
            // Filtrer par catégorie d'hôtel à Médine
            if ($request->has('hotel_medina') && $request->hotel_medina) {
                $query->where('hotel_medina', $request->hotel_medina);
            }
            
            // Filtrer par type de chambre
            if ($request->has('type_chambre') && $request->type_chambre) {
                $query->where('type_chambre', $request->type_chambre);
            }
            
            // Filtrer par services
            if ($request->has('assurance') && $request->assurance == '1') {
                $query->where('assurance', true);
            }
            
            if ($request->has('guide_prive') && $request->guide_prive == '1') {
                $query->where('guide_prive', true);
            }
            
            if ($request->has('transport_local') && $request->transport_local == '1') {
                $query->where('transport_local', true);
            }
            
            if ($request->has('repas_inclus') && $request->repas_inclus == '1') {
                $query->where('repas_inclus', true);
            }
            
            if ($request->has('zamzam') && $request->zamzam == '1') {
                $query->where('zamzam', true);
            }
            
            $packs = $query->orderBy('prix', 'asc')->get();
            
            // Si aucun pack trouvé, retourner les packs de démonstration
            if ($packs->isEmpty()) {
                return response()->json([
                    'success' => true,
                    'data' => $this->getDemoPacks(),
                    'count' => 4,
                    'is_demo' => true,
                    'message' => 'Aucun pack ne correspond à vos critères. Voici des packs de démonstration.'
                ]);
            }
            
            return response()->json([
                'success' => true,
                'data' => $packs,
                'count' => $packs->count(),
                'criteria' => $request->all()
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur dans filter packs: ' . $e->getMessage());
            
            return response()->json([
                'success' => true,
                'data' => $this->getDemoPacks(),
                'count' => 4,
                'is_demo' => true,
                'message' => 'Erreur technique, affichage des packs de démonstration'
            ]);
        }
    }

    /**
     * Filtre les packs par budget (pour la recherche rapide)
     */
    public function filterByBudget(Request $request)
    {
        $min = $request->get('min', 0);
        $max = $request->get('max', 100000);
        
        $packs = Pack::where('disponible', true)
                    ->whereBetween('prix', [$min, $max])
                    ->orderBy('prix', 'asc')
                    ->get();
        
        return response()->json([
            'success' => true,
            'data' => $packs,
            'count' => $packs->count()
        ]);
    }

    /**
     * Crée un nouveau pack (pour agent)
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'titre' => 'required|string|min:3|max:255',
                'description' => 'required|string|min:20',
                'prix' => 'required|numeric|min:100',
                'duree' => 'required|integer|min:1',
                'category' => 'required|string|in:eco,confort,premium,ramadan',
                'disponible' => 'boolean',
                'hotel' => 'nullable|string',
                'hotel_makkah' => 'nullable|string',
                'hotel_medina' => 'nullable|string',
                'transport' => 'required|string',
                'type_chambre' => 'nullable|string|in:simple,double,triple,quadruple,suite',
                'vue' => 'nullable|string|in:standard,ville,haram',
                'chambres_communicantes' => 'boolean',
                'assurance' => 'boolean',
                'visa' => 'boolean',
                'transport_local' => 'boolean',
                'guide_prive' => 'boolean',
                'repas_inclus' => 'boolean',
                'zamzam' => 'boolean',
                'sim_card' => 'boolean',
                'accompagnateur' => 'boolean',
                'visites' => 'boolean',
                'services' => 'nullable|string'
            ]);
            
            $validated['user_id'] = Auth::id();
            $validated['disponible'] = $validated['disponible'] ?? true;
            $validated['visa'] = $validated['visa'] ?? true;
            
            // Construire le champ hotel si non fourni
            if (empty($validated['hotel'])) {
                $hotelMakkah = $this->getHotelLabel($validated['hotel_makkah'] ?? 'standard');
                $hotelMedina = $this->getHotelLabel($validated['hotel_medina'] ?? 'standard');
                $validated['hotel'] = $hotelMakkah . ' / ' . $hotelMedina;
            }
            
            // Construire le champ services si non fourni
            if (empty($validated['services'])) {
                $services = [];
                if ($validated['visa'] ?? true) $services[] = '• Visa Omra inclus';
                if ($validated['assurance'] ?? false) $services[] = '• Assurance voyage';
                if ($validated['transport_local'] ?? false) $services[] = '• Transport local';
                if ($validated['guide_prive'] ?? false) $services[] = '• Guide privé francophone';
                if ($validated['repas_inclus'] ?? false) $services[] = '• Repas inclus';
                if ($validated['zamzam'] ?? false) $services[] = '• Eau Zamzam';
                if ($validated['sim_card'] ?? false) $services[] = '• Carte SIM locale';
                if ($validated['accompagnateur'] ?? false) $services[] = '• Accompagnateur dédié';
                if ($validated['visites'] ?? false) $services[] = '• Visites guidées';
                $validated['services'] = implode("\n", $services);
            }
            
            $pack = Pack::create($validated);
            
            return response()->json([
                'success' => true,
                'message' => 'Pack créé avec succès',
                'data' => $pack
            ], 201);
            
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur création pack: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du pack: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Affiche un pack spécifique
     */
    public function show($id)
    {
        try {
            $pack = Pack::findOrFail($id);
            
            // Vérifier les permissions
            $user = Auth::user();
            if ($user->role !== 'admin' && $pack->user_id !== $user->id && !$pack->disponible) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            return response()->json([
                'success' => true,
                'data' => $pack
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pack non trouvé'
            ], 404);
        }
    }

    /**
     * Met à jour un pack (pour agent)
     */
    public function update(Request $request, $id)
    {
        try {
            $pack = Pack::findOrFail($id);
            
            // Vérifier les permissions
            $user = Auth::user();
            if ($user->role !== 'admin' && $pack->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            $validated = $request->validate([
                'titre' => 'sometimes|string|min:3|max:255',
                'description' => 'sometimes|string|min:20',
                'prix' => 'sometimes|numeric|min:100',
                'duree' => 'sometimes|integer|min:1',
                'category' => 'sometimes|string|in:eco,confort,premium,ramadan',
                'disponible' => 'boolean',
                'hotel' => 'nullable|string',
                'hotel_makkah' => 'nullable|string',
                'hotel_medina' => 'nullable|string',
                'transport' => 'sometimes|string',
                'type_chambre' => 'nullable|string|in:simple,double,triple,quadruple,suite',
                'vue' => 'nullable|string|in:standard,ville,haram',
                'chambres_communicantes' => 'boolean',
                'assurance' => 'boolean',
                'visa' => 'boolean',
                'transport_local' => 'boolean',
                'guide_prive' => 'boolean',
                'repas_inclus' => 'boolean',
                'zamzam' => 'boolean',
                'sim_card' => 'boolean',
                'accompagnateur' => 'boolean',
                'visites' => 'boolean',
                'services' => 'nullable|string'
            ]);
            
            $pack->update($validated);
            
            return response()->json([
                'success' => true,
                'message' => 'Pack mis à jour avec succès',
                'data' => $pack
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprime un pack
     */
    public function destroy($id)
    {
        try {
            $pack = Pack::findOrFail($id);
            
            // Vérifier les permissions
            $user = Auth::user();
            if ($user->role !== 'admin' && $pack->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            $pack->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Pack supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Retourne le label de l'hôtel selon le niveau
     */
    private function getHotelLabel($level)
    {
        $labels = [
            'standard' => '⭐ Standard (500m-1km)',
            'confort' => '⭐⭐ Confort (300-500m)',
            'premium' => '⭐⭐⭐ Premium (moins de 300m)',
            'luxe' => '⭐⭐⭐⭐ Luxe (moins de 100m)'
        ];
        return $labels[$level] ?? $level;
    }

    /**
     * Packs de démonstration (fallback)
     */
    private function getDemoPacks()
    {
        return [
            [
                'id' => 1,
                'titre' => 'Omra Premium 2026',
                'description' => 'Voyage spirituel complet avec hôtel 5 étoiles à proximité du Haram. Service VIP et accompagnement personnalisé.',
                'prix' => 8999,
                'duree' => 15,
                'hotel' => '⭐⭐⭐⭐ Luxe (moins de 100m) / ⭐⭐⭐⭐ Luxe (moins de 100m)',
                'hotel_makkah' => 'luxe',
                'hotel_medina' => 'luxe',
                'transport' => 'Avion affaires',
                'services' => "• Visa Omra inclus\n• Assurance voyage\n• Guide privé francophone\n• Transport local\n• Repas inclus\n• Eau Zamzam",
                'disponible' => true,
                'category' => 'premium',
                'type_chambre' => 'double',
                'assurance' => true,
                'visa' => true,
                'transport_local' => true,
                'guide_prive' => true,
                'repas_inclus' => true,
                'zamzam' => true,
                'isDemo' => true,
                'agent_nom' => 'OmraTravel',
                'agent_agence' => 'Agence Officielle'
            ],
            [
                'id' => 2,
                'titre' => 'Omra Confort Plus',
                'description' => 'Séjour confortable avec hôtels de qualité à distance raisonnable des lieux saints. Idéal pour les familles.',
                'prix' => 5499,
                'duree' => 12,
                'hotel' => '⭐⭐ Confort (300-500m) / ⭐⭐ Confort (300-500m)',
                'hotel_makkah' => 'confort',
                'hotel_medina' => 'confort',
                'transport' => 'Avion confort',
                'services' => "• Visa Omra inclus\n• Transport local\n• Petit-déjeuner inclus",
                'disponible' => true,
                'category' => 'confort',
                'type_chambre' => 'double',
                'assurance' => false,
                'visa' => true,
                'transport_local' => true,
                'guide_prive' => false,
                'repas_inclus' => true,
                'zamzam' => false,
                'isDemo' => true,
                'agent_nom' => 'OmraTravel',
                'agent_agence' => 'Agence Officielle'
            ],
            [
                'id' => 3,
                'titre' => 'Omra Économique',
                'description' => 'Pack abordable pour les petits budgets, sans compromis sur l\'essentiel.',
                'prix' => 3499,
                'duree' => 10,
                'hotel' => '⭐ Standard (500m-1km) / ⭐ Standard (500m-1km)',
                'hotel_makkah' => 'standard',
                'hotel_medina' => 'standard',
                'transport' => 'Avion économique',
                'services' => "• Visa Omra inclus\n• Transport aéroport",
                'disponible' => true,
                'category' => 'eco',
                'type_chambre' => 'double',
                'assurance' => false,
                'visa' => true,
                'transport_local' => false,
                'guide_prive' => false,
                'repas_inclus' => false,
                'zamzam' => false,
                'isDemo' => true,
                'agent_nom' => 'OmraTravel',
                'agent_agence' => 'Agence Officielle'
            ],
            [
                'id' => 4,
                'titre' => 'Omra Ramadan Spécial',
                'description' => 'Offre spéciale pour le mois sacré du Ramadan avec services dédiés.',
                'prix' => 6999,
                'duree' => 20,
                'hotel' => '⭐⭐⭐ Premium (moins de 300m) / ⭐⭐⭐ Premium (moins de 300m)',
                'hotel_makkah' => 'premium',
                'hotel_medina' => 'premium',
                'transport' => 'Vol direct',
                'services' => "• Visa Omra inclus\n• Assurance voyage\n• Guide privé\n• Repas pour Iftar et Suhur\n• Eau Zamzam",
                'disponible' => true,
                'category' => 'ramadan',
                'type_chambre' => 'double',
                'assurance' => true,
                'visa' => true,
                'transport_local' => true,
                'guide_prive' => true,
                'repas_inclus' => true,
                'zamzam' => true,
                'isDemo' => true,
                'agent_nom' => 'OmraTravel',
                'agent_agence' => 'Agence Officielle'
            ]
        ];
    }
}