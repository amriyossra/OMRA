<?php

namespace App\Services;

use App\Models\Message;
use App\Models\User;
use App\Notifications\NewMessageNotification;

class MessageNotificationService
{
    public function sendNotification(Message $message)
    {
        $receiver = $message->receiver;
        
        // Envoyer une notification en base de données
        $receiver->notify(new NewMessageNotification($message));
        
        // Optionnel: envoyer une notification push ou email
        // $receiver->notify(new NewMessageEmailNotification($message));
    }
}