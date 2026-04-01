<?php
// app/Models/DemandePersonnalisee.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DemandePersonnalisee extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'demande_personnalisees';

    protected $fillable = [
        'user_id',
        'nom',
        'prenom',
        'email',
        'telephone',
        'date_naissance',
        'lieu_naissance',
        'nationalite',
        'passeport_numero',
        'passeport_expiration',
        'adresse',
        'code_postal',
        'ville',
        'pays',
        'nombre_personnes',
        'nombre_chambres',
        'type_chambre',
        'assurance',
        'visa',
        'transport_local',
        'guide_prive',
        'regime_alimentaire',
        'regime_alimentaire_autre',
        'probleme_sante',
        'informations_medicales',
        'pack_titre',
        'pack_prix',
        'pack_duree',
        'pack_hotel',
        'pack_transport',
        'prix_total',
        'statut_paiement',
        'notes_pelerin',
        'code_reservation',
        'statut',
        'demandes_speciales',
        'budget',
        'date_depart',
        'date_retour',
        'ville_depart',
        'hotel_makkah',
        'hotel_medina',
        'budget_min',
        'budget_max',
        'repas_inclus',
        'zamzam',
        'duree',
    ];

    protected $casts = [
        'date_naissance' => 'date',
        'passeport_expiration' => 'date',
        'date_depart' => 'date',
        'date_retour' => 'date',
        'assurance' => 'boolean',
        'visa' => 'boolean',
        'transport_local' => 'boolean',
        'guide_prive' => 'boolean',
        'repas_inclus' => 'boolean',
        'zamzam' => 'boolean',
        'probleme_sante' => 'boolean',
        'prix_total' => 'decimal:2',
        'acompte' => 'decimal:2',
        'budget' => 'decimal:2',
        'budget_min' => 'decimal:2',
        'budget_max' => 'decimal:2',
        'duree' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function documents()
    {
        return $this->hasMany(DemandeDocument::class, 'demande_id');
    }

    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    public function scopeTraitees($query)
    {
        return $query->where('statut', 'traitee');
    }
}
