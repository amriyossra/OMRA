<?php
// app/Http/Controllers/MessageController.php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MessageController extends Controller
{
    /**
     * Envoyer un message
     */
    public function send(Request $request)
    {
        try {
            $validated = $request->validate([
                'receiver_id' => 'required|exists:users,id',
                'message' => 'required|string|max:5000',
                'subject' => 'nullable|string|max:255',
                'reservation_id' => 'nullable|exists:reservations,id'
            ]);

            $sender = Auth::user();
            
            Log::info('Envoi message', [
                'sender_id' => $sender->id,
                'receiver_id' => $validated['receiver_id'],
                'message' => substr($validated['message'], 0, 50)
            ]);

            $message = Message::create([
                'sender_id' => $sender->id,
                'receiver_id' => $validated['receiver_id'],
                'message' => $validated['message'],
                'subject' => $validated['subject'] ?? 'Message de ' . ($sender->prenom ? $sender->prenom . ' ' . $sender->nom : $sender->name),
                'reservation_id' => $validated['reservation_id'] ?? null,
                'is_read' => false
            ]);

            $message->load(['sender', 'receiver']);

            return response()->json([
                'success' => true,
                'message' => 'Message envoyé avec succès',
                'data' => [
                    'id' => $message->id,
                    'sender_id' => $message->sender_id,
                    'receiver_id' => $message->receiver_id,
                    'message' => $message->message,
                    'subject' => $message->subject,
                    'is_read' => $message->is_read,
                    'created_at' => $message->created_at,
                    'sender' => $message->sender ? [
                        'id' => $message->sender->id,
                        'name' => $message->sender->prenom ? $message->sender->prenom . ' ' . $message->sender->nom : $message->sender->name,
                        'email' => $message->sender->email,
                        'role' => $message->sender->role
                    ] : null,
                    'receiver' => $message->receiver ? [
                        'id' => $message->receiver->id,
                        'name' => $message->receiver->prenom ? $message->receiver->prenom . ' ' . $message->receiver->nom : $message->receiver->name,
                        'email' => $message->receiver->email,
                        'role' => $message->receiver->role
                    ] : null
                ]
            ], 201);
            
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreurs de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur envoi message: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'envoi du message: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer les conversations
     */
    public function getConversations()
    {
        try {
            $userId = Auth::id();
            $user = Auth::user();
            $userType = $user->role === 'agent' ? 'agent' : 'user';
            
            Log::info('Récupération conversations', ['user_id' => $userId, 'user_type' => $userType]);
            
            // Récupérer tous les utilisateurs avec qui l'utilisateur a échangé des messages
            $conversations = DB::table('messages')
                ->select(
                    DB::raw('CASE 
                        WHEN sender_id = ' . $userId . ' THEN receiver_id 
                        ELSE sender_id 
                    END as other_user_id'),
                    DB::raw('MAX(created_at) as last_message_date'),
                    DB::raw('COUNT(CASE WHEN receiver_id = ' . $userId . ' AND is_read = 0 THEN 1 END) as unread_count')
                )
                ->where('sender_id', $userId)
                ->orWhere('receiver_id', $userId)
                ->groupBy('other_user_id')
                ->orderBy('last_message_date', 'desc')
                ->get();

            $otherUserIds = $conversations->pluck('other_user_id')->toArray();
            $users = User::whereIn('id', $otherUserIds)->get()->keyBy('id');

            $result = [];
            foreach ($conversations as $conv) {
                $lastMessage = Message::where(function($query) use ($userId, $conv) {
                        $query->where('sender_id', $userId)->where('receiver_id', $conv->other_user_id);
                    })
                    ->orWhere(function($query) use ($userId, $conv) {
                        $query->where('sender_id', $conv->other_user_id)->where('receiver_id', $userId);
                    })
                    ->orderBy('created_at', 'desc')
                    ->first();

                $user = $users[$conv->other_user_id] ?? null;
                
                if ($user) {
                    $result[] = [
                        'other_user_id' => $conv->other_user_id,
                        'last_message_date' => $conv->last_message_date,
                        'last_message_date_formatted' => $lastMessage ? $this->formatDate($lastMessage->created_at) : null,
                        'unread_count' => $conv->unread_count,
                        'last_message' => $lastMessage ? $lastMessage->message : null,
                        'user' => [
                            'id' => $user->id,
                            'name' => $user->prenom ? $user->prenom . ' ' . $user->nom : $user->name,
                            'email' => $user->email,
                            'role' => $user->role,
                            'avatar' => null
                        ]
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'data' => $result
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur getConversations: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des conversations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer une conversation avec un utilisateur
     */
    public function getConversation($userId)
    {
        try {
            $currentUserId = Auth::id();
            
            Log::info('Récupération conversation', [
                'current_user' => $currentUserId,
                'other_user' => $userId
            ]);

            $messages = Message::where(function($query) use ($currentUserId, $userId) {
                    $query->where('sender_id', $currentUserId)->where('receiver_id', $userId);
                })
                ->orWhere(function($query) use ($currentUserId, $userId) {
                    $query->where('sender_id', $userId)->where('receiver_id', $currentUserId);
                })
                ->with(['sender', 'receiver'])
                ->orderBy('created_at', 'asc')
                ->get();

            // Marquer comme lus les messages reçus
            $updated = Message::where('sender_id', $userId)
                ->where('receiver_id', $currentUserId)
                ->where('is_read', false)
                ->update(['is_read' => true, 'read_at' => now()]);
                
            if ($updated > 0) {
                Log::info('Messages marqués comme lus', ['count' => $updated]);
            }

            return response()->json([
                'success' => true,
                'data' => $messages->map(function($message) {
                    return [
                        'id' => $message->id,
                        'sender_id' => $message->sender_id,
                        'receiver_id' => $message->receiver_id,
                        'message' => $message->message,
                        'subject' => $message->subject,
                        'is_read' => $message->is_read,
                        'created_at' => $message->created_at,
                        'sender' => $message->sender ? [
                            'id' => $message->sender->id,
                            'name' => $message->sender->prenom ? $message->sender->prenom . ' ' . $message->sender->nom : $message->sender->name,
                            'email' => $message->sender->email,
                            'role' => $message->sender->role
                        ] : null,
                        'receiver' => $message->receiver ? [
                            'id' => $message->receiver->id,
                            'name' => $message->receiver->prenom ? $message->receiver->prenom . ' ' . $message->receiver->nom : $message->receiver->name,
                            'email' => $message->receiver->email,
                            'role' => $message->receiver->role
                        ] : null
                    ];
                })
            ]);
            
        } catch (\Exception $e) {
            Log::error('Erreur getConversation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la conversation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Récupérer le nombre de messages non lus
     */
    public function getUnreadCount()
    {
        try {
            $count = Message::where('receiver_id', Auth::id())
                ->where('is_read', false)
                ->count();

            return response()->json([
                'success' => true,
                'count' => $count
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Formater la date
     */
    private function formatDate($date)
    {
        $now = now();
        $diff = $now->diffInMinutes($date);
        
        if ($diff < 1) return 'À l\'instant';
        if ($diff < 60) return "Il y a $diff min";
        if ($diff < 1440) return "Il y a " . floor($diff / 60) . "h";
        if ($diff < 10080) return "Il y a " . floor($diff / 1440) . "j";
        
        return $date->format('d/m/Y H:i');
    }
}