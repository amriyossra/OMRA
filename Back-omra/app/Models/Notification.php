<?php
// app/Models/Notification.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Notification extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'notifications';

    protected $fillable = [
        'sender_id',
        'sender_type',
        'receiver_id',
        'receiver_type',
        'type',
        'message',
        'metadata',
        'is_read',
        'read_at'
    ];

    protected $casts = [
        'metadata' => 'array',
        'is_read' => 'boolean',
        'read_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Relation avec l'expéditeur (polymorphique)
     */
    public function sender()
    {
        return $this->morphTo();
    }

    /**
     * Relation avec le destinataire (polymorphique)
     */
    public function receiver()
    {
        return $this->morphTo();
    }

    /**
     * Scope pour les notifications non lues
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope pour les notifications d'un destinataire
     */
    public function scopeForReceiver($query, $receiverId, $receiverType)
    {
        return $query->where('receiver_id', $receiverId)
                     ->where('receiver_type', $receiverType);
    }

    /**
     * Marquer comme lue
     */
    public function markAsRead()
    {
        $this->is_read = true;
        $this->read_at = now();
        return $this->save();
    }
}