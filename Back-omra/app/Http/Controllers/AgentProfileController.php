<?php
// app/Http/Controllers/AgentProfileController.php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class AgentProfileController extends Controller
{
    /**
     * Récupérer le profil de l'agent connecté
     */
    public function getProfile(Request $request)
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }
            
            // Vérifier que l'utilisateur est un agent
            if ($user->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès non autorisé. Seuls les agents peuvent accéder à cette ressource.'
                ], 403);
            }
            
            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $user->id,
                    'prenom' => $user->prenom,
                    'nom' => $user->nom,
                    'email' => $user->email,
                    'telephone' => $user->telephone,
                    'nom_agence' => $user->agence, // Changé: agence au lieu de nom_agence
                    'role' => $user->role,
                    'avatar' => $user->avatar ?? null,
                    'access_code' => $user->access_code,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur récupération profil agent', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour le profil de l'agent connecté
     */
    public function updateProfile(Request $request)
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }
            
            // Vérifier que l'utilisateur est un agent
            if ($user->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès non autorisé. Seuls les agents peuvent mettre à jour ce profil.'
                ], 403);
            }
            
            // Validation des données
            $validator = Validator::make($request->all(), [
                'prenom' => 'required|string|max:255',
                'nom' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email,' . $user->id,
                'telephone' => 'nullable|string|max:20',
                'nom_agence' => 'nullable|string|max:255', // On garde nom_agence dans la requête
            ]);
            
            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }
            
            // Mise à jour des données
            $user->prenom = $request->prenom;
            $user->nom = $request->nom;
            $user->email = $request->email;
            $user->telephone = $request->telephone;
            $user->agence = $request->nom_agence; // Changé: agence au lieu de nom_agence
            $user->save();
            
            Log::info('Profil agent mis à jour', [
                'agent_id' => $user->id,
                'email' => $user->email
            ]);
            
            return response()->json([
                'success' => true,
                'message' => 'Profil mis à jour avec succès',
                'data' => [
                    'id' => $user->id,
                    'prenom' => $user->prenom,
                    'nom' => $user->nom,
                    'email' => $user->email,
                    'telephone' => $user->telephone,
                    'nom_agence' => $user->agence, // Changé: agence au lieu de nom_agence
                    'role' => $user->role,
                    'avatar' => $user->avatar ?? null,
                    'access_code' => $user->access_code,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at
                ]
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur mise à jour profil agent', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour l'avatar de l'agent
     */
    public function updateAvatar(Request $request)
    {
        try {
            $user = Auth::user();
            
            if (!$user || $user->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            $validator = Validator::make($request->all(), [
                'avatar' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048'
            ]);
            
            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }
            
            if ($request->hasFile('avatar')) {
                $avatar = $request->file('avatar');
                $filename = time() . '_' . $user->id . '.' . $avatar->getClientOriginalExtension();
                $path = $avatar->storeAs('avatars', $filename, 'public');
                
                $user->avatar = '/storage/' . $path;
                $user->save();
                
                return response()->json([
                    'success' => true,
                    'message' => 'Avatar mis à jour avec succès',
                    'data' => [
                        'avatar' => $user->avatar
                    ]
                ]);
            }
            
            return response()->json([
                'success' => false,
                'message' => 'Aucun fichier téléchargé'
            ], 400);
            
        } catch (\Exception $e) {
            Log::error('Erreur mise à jour avatar', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Changer le mot de passe de l'agent
     */
    public function changePassword(Request $request)
    {
        try {
            $user = Auth::user();
            
            if (!$user || $user->role !== 'agent') {
                return response()->json([
                    'success' => false,
                    'message' => 'Non autorisé'
                ], 403);
            }
            
            $validator = Validator::make($request->all(), [
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6|confirmed',
            ]);
            
            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }
            
            // Vérifier l'ancien mot de passe
            if (!\Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Mot de passe actuel incorrect'
                ], 400);
            }
            
            // Mettre à jour le mot de passe
            $user->password = \Hash::make($request->new_password);
            $user->save();
            
            Log::info('Mot de passe agent modifié', ['agent_id' => $user->id]);
            
            return response()->json([
                'success' => true,
                'message' => 'Mot de passe modifié avec succès'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur changement mot de passe', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur serveur: ' . $e->getMessage()
            ], 500);
        }
    }
}