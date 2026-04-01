<?php
// app/Http/Controllers/AuthController.php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        try {
            Log::info('=== DÉBUT INSCRIPTION ===');
            Log::info('Données reçues:', $request->all());

            // Validation de base commune à tous les rôles
            $validator = Validator::make($request->all(), [
                'email' => 'required|email|max:255',
                'password' => 'required|min:8|confirmed',
                'role' => 'required|in:pelerin,agent,admin',
                'prenom' => 'required|string|max:255',
                'nom' => 'required|string|max:255',
                'telephone' => 'required|string|max:20',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Vérifier si l'email existe déjà
            $existingUser = User::where('email', $request->email)->first();
            if ($existingUser) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet email est déjà utilisé',
                    'error_code' => 'EMAIL_EXISTS'
                ], 409);
            }

            // Préparer les données de base
            $userData = [
                'prenom' => $request->prenom,
                'nom' => $request->nom,
                'email' => $request->email,
                'telephone' => $request->telephone,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'active' => true,
                'is_verified' => true,
            ];

            // ========== LOGIQUE SPÉCIFIQUE PÈLERIN ==========
            if ($request->role === 'pelerin') {
                $validatorPelerin = Validator::make($request->all(), [
                    'civilite' => 'required|in:Monsieur,Madame,Mademoiselle',
                    'adresse' => 'required|string|max:255',
                    'ville' => 'required|string|max:100',
                    'pays' => 'required|string|max:100',
                ]);

                if ($validatorPelerin->fails()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur de validation pour le pèlerin',
                        'errors' => $validatorPelerin->errors()
                    ], 422);
                }

                $userData['civilite'] = $request->civilite;
                $userData['adresse'] = $request->adresse;
                $userData['ville'] = $request->ville;
                $userData['pays'] = $request->pays;
                
                if ($request->code_postal) {
                    $userData['code_postal'] = $request->code_postal;
                }
                if ($request->nationalite) {
                    $userData['nationalite'] = $request->nationalite;
                }
            }
            
            // ========== LOGIQUE SPÉCIFIQUE AGENT ==========
            elseif ($request->role === 'agent') {
                $validatorAgent = Validator::make($request->all(), [
                    'access_code' => 'required|string',
                    'nom_agence' => 'required|string|max:255'
                ]);

                if ($validatorAgent->fails()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur de validation pour l\'agent',
                        'errors' => $validatorAgent->errors()
                    ], 422);
                }
                

                $userData['nom_agence'] = $request->nom_agence;
                $userData['access_code'] = $request->access_code;
                $userData['is_verified'] = true;
            }
            
            // ========== LOGIQUE SPÉCIFIQUE ADMIN ==========
            elseif ($request->role === 'admin') {
                $validatorAdmin = Validator::make($request->all(), [
                    'access_code' => 'required|string'
                ]);

                if ($validatorAdmin->fails()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Code d\'accès requis pour l\'administrateur',
                        'errors' => $validatorAdmin->errors()
                    ], 422);
                }

                // Vérifier le code d'accès admin
                $validAdminCodes = ['ADMIN2024', 'ADMIN2025', 'ADMIN2026', 'SUPERADMIN'];
                if (!in_array($request->access_code, $validAdminCodes)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Code d\'accès administrateur invalide',
                        'error_code' => 'INVALID_ACCESS_CODE'
                    ], 422);
                }

                $userData['access_code'] = $request->access_code;
                $userData['is_verified'] = true;
            }

            // Créer l'utilisateur
            $user = User::create($userData);
            
            Log::info('✅ Inscription réussie', [
                'user_id' => $user->id, 
                'role' => $user->role,
                'email' => $user->email
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Inscription réussie ! Veuillez vous connecter.',
                'user' => [
                    'id' => $user->id,
                    'prenom' => $user->prenom,
                    'nom' => $user->nom,
                    'email' => $user->email,
                    'role' => $user->role,
                    'telephone' => $user->telephone,
                ],
                'role' => $request->role
            ], 201);

        } catch (ValidationException $e) {
            Log::error('❌ Erreur validation:', $e->errors());
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
                'error_code' => 'VALIDATION_ERROR'
            ], 422);
        } catch (QueryException $e) {
            Log::error('❌ Erreur DB:', ['error' => $e->getMessage()]);
            if ($e->errorInfo[1] == 1062) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet email est déjà utilisé',
                    'error_code' => 'EMAIL_EXISTS'
                ], 409);
            }
            return response()->json([
                'success' => false,
                'message' => 'Erreur base de données: ' . $e->getMessage(),
                'error_code' => 'DB_ERROR'
            ], 500);
        } catch (\Exception $e) {
            Log::error('❌ Erreur inscription:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage(),
                'error_code' => 'UNKNOWN_ERROR'
            ], 500);
        }
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required',
                'role' => 'required|in:pelerin,agent,admin'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Chercher l'utilisateur par email et rôle
            $user = User::where('email', $request->email)
                       ->where('role', $request->role)
                       ->first();

            // Vérifier les credentials
            if (!$user || !Hash::check($request->password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email ou mot de passe incorrect'
                ], 401);
            }

            // Vérifier si le compte est actif
            if (!$user->active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Votre compte a été désactivé. Veuillez contacter l\'administrateur.',
                    'error_code' => 'ACCOUNT_DISABLED'
                ], 403);
            }

            // Supprimer les anciens tokens
            $user->tokens()->delete();
            
            // Générer un nouveau token
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Connexion réussie',
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'prenom' => $user->prenom,
                    'nom' => $user->nom,
                    'email' => $user->email,
                    'role' => $user->role,
                    'telephone' => $user->telephone,
                    'civilite' => $user->civilite,
                    'adresse' => $user->adresse,
                    'ville' => $user->ville,
                    'pays' => $user->pays,
                ],
                'role' => $user->role
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur login:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la connexion: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        try {
            $request->user()->currentAccessToken()->delete();
            return response()->json([
                'success' => true,
                'message' => 'Déconnexion réussie'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la déconnexion: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check if email exists
     */
    public function checkEmail(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'role' => 'required|in:pelerin,agent,admin'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $exists = User::where('email', $request->email)
                         ->where('role', $request->role)
                         ->exists();

            return response()->json([
                'success' => true,
                'exists' => $exists,
                'message' => $exists ? 'Email déjà utilisé' : 'Email disponible'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la vérification: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get authenticated user
     */
    public function getUser(Request $request)
    {
        try {
            $user = $request->user();
            return response()->json([
                'success' => true,
                'user' => $user
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}