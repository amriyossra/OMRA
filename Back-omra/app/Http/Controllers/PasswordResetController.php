<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class PasswordResetController extends Controller
{
    // Vérifier si l'email existe pour un rôle donné
    public function checkEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'role' => 'required|in:pelerin,agent,admin'
        ]);

        Log::info('Vérification email - Requête reçue', [
            'email' => $request->email,
            'role' => $request->role
        ]);

        // Rechercher dans la table users avec le rôle spécifié
        $user = User::where('email', $request->email)
                    ->where('role', $request->role)
                    ->first();
        
        if ($user) {
            Log::info('Email trouvé !', [
                'id' => $user->id,
                'email' => $user->email,
                'nom' => $user->nom,
                'prenom' => $user->prenom
            ]);
            return response()->json(['exists' => true]);
        } else {
            Log::warning('Email non trouvé', [
                'email' => $request->email,
                'role' => $request->role
            ]);
            return response()->json(['exists' => false]);
        }
    }

    // Réinitialisation directe du mot de passe
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'role' => 'required|in:pelerin,agent,admin',
            'password' => 'required|min:6|confirmed'
        ]);

        Log::info('Tentative de réinitialisation', [
            'email' => $request->email,
            'role' => $request->role
        ]);

        // Chercher l'utilisateur avec le rôle spécifié
        $user = User::where('email', $request->email)
                    ->where('role', $request->role)
                    ->first();

        if (!$user) {
            Log::error('Utilisateur non trouvé', [
                'email' => $request->email,
                'role' => $request->role
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Aucun compte trouvé avec cet email pour ce rôle'
            ], 404);
        }

        Log::info('Utilisateur trouvé', [
            'id' => $user->id,
            'nom' => $user->nom,
            'prenom' => $user->prenom
        ]);

        // Mettre à jour le mot de passe
        $user->password = Hash::make($request->password);
        $user->save();

        Log::info('Mot de passe réinitialisé avec succès');

        return response()->json([
            'success' => true,
            'message' => 'Mot de passe réinitialisé avec succès'
        ]);
    }
}