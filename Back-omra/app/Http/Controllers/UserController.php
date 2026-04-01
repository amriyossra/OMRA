<?php
// app/Http/Controllers/UserController.php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    public function updateProfile(Request $request)
    {
        try {
            $user = Auth::user();

            $validator = Validator::make($request->all(), [
                'civilite' => 'nullable|string|max:10',
                'prenom'   => 'sometimes|string|max:255',
                'nom'      => 'sometimes|string|max:255',
                'email'    => 'sometimes|email|unique:users,email,' . $user->id,
                'telephone' => 'nullable|string|max:20',
                'adresse'  => 'nullable|string|max:255',
                'ville'    => 'nullable|string|max:100',
                'pays'     => 'nullable|string|max:100',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user->update($request->only([
                'civilite', 'prenom', 'nom', 'email', 'telephone',
                'adresse', 'ville', 'pays'
            ]));

            return response()->json([
                'success' => true,
                'message' => 'Profil mis à jour avec succès.',
                'user' => $user
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function deleteAccount(Request $request)
    {
        try {
            $user = Auth::user();

            $user->reservations()->delete();
            $user->demandesPersonnalisees()->delete();
            $user->testimonials()->delete();
            $user->sentNotifications()->delete();
            $user->receivedNotifications()->delete();
            $user->tokens()->delete();
            $user->delete();

            return response()->json([
                'success' => true,
                'message' => 'Votre compte a été supprimé définitivement.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}