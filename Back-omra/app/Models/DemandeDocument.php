<?php
// app/Models/DemandeDocument.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DemandeDocument extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'demande_documents';

    protected $fillable = [
        'demande_id',
        'type',
        'original_name',
        'file_name',
        'file_path',
        'file_type',
        'file_size',
        'description',
        'metadata',
        'status',
        'validated_at',
        'validated_by',
        'validation_comment',
        'version'
    ];

    protected $casts = [
        'metadata' => 'array',
        'validated_at' => 'datetime',
        'file_size' => 'integer',
        'version' => 'integer'
    ];

    /**
     * Relation avec la demande personnalisée
     */
    public function demande()
    {
        return $this->belongsTo(DemandePersonnalisee::class, 'demande_id');
    }

    /**
     * Scope pour les documents en attente
     */
    public function scopeEnAttente($query)
    {
        return $query->where('status', 'en_attente');
    }

    /**
     * Scope pour les documents valides
     */
    public function scopeValides($query)
    {
        return $query->where('status', 'valide');
    }

    /**
     * Marquer comme validé
     */
    public function valider($userId, $comment = null)
    {
        $this->status = 'valide';
        $this->validated_at = now();
        $this->validated_by = $userId;
        $this->validation_comment = $comment;
        return $this->save();
    }

    /**
     * Marquer comme refusé
     */
    public function refuser($userId, $comment = null)
    {
        $this->status = 'refuse';
        $this->validated_at = now();
        $this->validated_by = $userId;
        $this->validation_comment = $comment;
        return $this->save();
    }

    /**
     * Obtenir l'URL du document
     */
    public function getUrlAttribute()
    {
        return asset('storage/' . $this->file_path);
    }
}