<?php
// app/Services/NotificationService.php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;

class NotificationService
{
    /**
     * Envoyer une notification
     */
    public function send($sender, $receiver, string $type, string $message, array $metadata = [])
    {
        return Notification::create([
            'sender_id' => $sender->id,
            'sender_type' => $this->getType($sender),
            'receiver_id' => $receiver->id,
            'receiver_type' => $this->getType($receiver),
            'type' => $type,
            'message' => $message,
            'metadata' => $metadata,
            'is_read' => false
        ]);
    }

    /**
     * Récupérer le type de l'utilisateur
     */
    private function getType($user): string
    {
        if ($user instanceof User) {
            return $user->role === 'agent' ? 'agent' : 'user';
        }
        return get_class($user);
    }

    /**
     * Marquer toutes les notifications comme lues pour un destinataire
     */
    public function markAllAsRead($receiver)
    {
        return Notification::forReceiver($receiver->id, $this->getType($receiver))
            ->unread()
            ->update(['is_read' => true, 'read_at' => now()]);
    }

    /**
     * Compter les notifications non lues
     */
    public function getUnreadCount($receiver): int
    {
        return Notification::forReceiver($receiver->id, $this->getType($receiver))
            ->unread()
            ->count();
    }
}