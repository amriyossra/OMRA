<?php
// app/Http/Controllers/TestimonialController.php

namespace App\Http\Controllers;

use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class TestimonialController extends Controller
{
    /**
     * Affiche les avis approuvés (public)
     */
    public function index()
    {
        $testimonials = Testimonial::with('user:id,nom,prenom')
            ->approved()
            ->latest()
            ->get()
            ->map(function ($testimonial) {
                return [
                    'id' => $testimonial->id,
                    'user_name' => $testimonial->user->prenom . ' ' . $testimonial->user->nom,
                    'rating' => $testimonial->rating,
                    'comment' => $testimonial->comment,
                    'created_at' => $testimonial->created_at->format('d/m/Y'),
                    'can_modify' => false
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $testimonials
        ]);
    }

    /**
     * Récupère les avis de l'utilisateur connecté
     */
    public function myTestimonials()
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non authentifié'
                ], 401);
            }
            
            $testimonials = Testimonial::where('user_id', $user->id)
                ->latest()
                ->get()
                ->map(function ($testimonial) {
                    return [
                        'id' => $testimonial->id,
                        'rating' => $testimonial->rating,
                        'comment' => $testimonial->comment,
                        'status' => $testimonial->status,
                        'created_at' => $testimonial->created_at->format('d/m/Y'),
                        'can_modify' => true // ← L'utilisateur peut modifier son propre avis
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $testimonials
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur myTestimonials: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération'
            ], 500);
        }
    }

    /**
     * Soumet un nouvel avis
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'rating' => 'required|integer|min:1|max:5',
                'comment' => 'required|string|min:5|max:1000',
                'reservation_id' => 'nullable|exists:reservations,id'
            ]);

            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Non authentifié'
                ], 401);
            }

            // Vérifier si l'utilisateur a déjà un avis
            $existing = Testimonial::where('user_id', $user->id)->first();
            if ($existing) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous avez déjà donné un avis. Vous pouvez le modifier.'
                ], 400);
            }

            $testimonial = Testimonial::create([
                'user_id' => $user->id,
                'reservation_id' => $request->reservation_id,
                'rating' => $request->rating,
                'comment' => $request->comment,
                'status' => 'approved' // Approuvé directement
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $testimonial->id,
                    'user_name' => $user->prenom . ' ' . $user->nom,
                    'rating' => $testimonial->rating,
                    'comment' => $testimonial->comment,
                    'status' => $testimonial->status,
                    'created_at' => $testimonial->created_at->format('d/m/Y'),
                    'can_modify' => true
                ],
                'message' => 'Avis soumis avec succès.'
            ], 201);
            
        } catch (\Exception $e) {
            Log::error('Erreur store testimonial: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Met à jour un avis existant
     */
    public function update(Request $request, $id)
    {
        try {
            $testimonial = Testimonial::where('id', $id)
                ->where('user_id', Auth::id())
                ->firstOrFail();

            $request->validate([
                'rating' => 'required|integer|min:1|max:5',
                'comment' => 'required|string|min:5|max:1000',
            ]);

            $testimonial->update([
                'rating' => $request->rating,
                'comment' => $request->comment,
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $testimonial->id,
                    'rating' => $testimonial->rating,
                    'comment' => $testimonial->comment,
                    'status' => $testimonial->status,
                    'can_modify' => true
                ],
                'message' => 'Avis mis à jour.'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur update testimonial: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprime un avis
     */
    public function destroy($id)
    {
        try {
            $testimonial = Testimonial::where('id', $id)
                ->where('user_id', Auth::id())
                ->firstOrFail();
                
            $testimonial->delete();

            return response()->json([
                'success' => true,
                'message' => 'Avis supprimé.'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur destroy testimonial: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}