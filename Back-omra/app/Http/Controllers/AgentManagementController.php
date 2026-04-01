<?php
// app/Http/Controllers/Admin/AgentManagementController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AgentManagementController extends Controller
{
    private function checkAdmin(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            abort(403, 'Accès non autorisé.');
        }
        return true;
    }

    public function pendingAgents(Request $request)
    {
        try {
            $this->checkAdmin($request);
            
            $agents = User::where('role', 'agent')
                          ->where('is_verified', false)
                          ->orderBy('created_at', 'desc')
                          ->get(['id', 'prenom', 'nom', 'email', 'telephone', 'nom_agence', 'created_at']);
            
            return response()->json([
                'success' => true,
                'agents' => $agents,
                'count' => $agents->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function allAgents(Request $request)
    {
        try {
            $this->checkAdmin($request);
            
            $agents = User::where('role', 'agent')
                          ->orderBy('created_at', 'desc')
                          ->get(['id', 'prenom', 'nom', 'email', 'telephone', 'nom_agence', 'is_verified', 'created_at']);
            
            return response()->json([
                'success' => true,
                'agents' => $agents,
                'count' => $agents->count()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function agentDetails(Request $request, $id)
    {
        try {
            $this->checkAdmin($request);
            
            $agent = User::where('role', 'agent')
                         ->where('id', $id)
                         ->firstOrFail();
            
            return response()->json([
                'success' => true,
                'agent' => $agent
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Agent non trouvé'
            ], 404);
        }
    }

    public function verifyAgent(Request $request, $id)
    {
        try {
            $this->checkAdmin($request);
            
            $agent = User::where('role', 'agent')
                         ->where('id', $id)
                         ->firstOrFail();
            
            if ($agent->is_verified) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ce compte agent est déjà vérifié'
                ], 400);
            }
            
            $agent->is_verified = true;
            $agent->save();
            
            return response()->json([
                'success' => true,
                'message' => 'Agent validé avec succès',
                'agent' => $agent
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function rejectAgent(Request $request, $id)
    {
        try {
            $this->checkAdmin($request);
            
            $agent = User::where('role', 'agent')
                         ->where('id', $id)
                         ->firstOrFail();
            
            $agent->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Agent rejeté et supprimé'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }

    public function stats(Request $request)
    {
        try {
            $this->checkAdmin($request);
            
            $totalAgents = User::where('role', 'agent')->count();
            $pendingAgents = User::where('role', 'agent')
                                 ->where('is_verified', false)
                                 ->count();
            $verifiedAgents = User::where('role', 'agent')
                                  ->where('is_verified', true)
                                  ->count();
            
            return response()->json([
                'success' => true,
                'stats' => [
                    'total' => $totalAgents,
                    'pending' => $pendingAgents,
                    'verified' => $verifiedAgents,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    }
}