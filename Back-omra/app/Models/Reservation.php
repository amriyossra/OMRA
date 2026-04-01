<?php
// app/Models/Reservation.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Reservation extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'reservations';

    protected $fillable = [
        // Identifiants
        'user_id',
        'pack_id',
        'group_id',
        'code_reservation',

        // Statuts
        'statut',
        'statut_paiement',

        // Dates
        'date_depart',
        'date_retour',
        'date_naissance',
        'passeport_expiration',
        'date_confirmation',
        'date_annulation',

        // Informations personnelles
        'nom',
        'prenom',
        'email',
        'telephone',
        'lieu_naissance',
        'nationalite',

        // Passeport
        'passeport_numero',

        // Adresse
        'adresse',
        'code_postal',
        'ville',
        'pays',

        // Détails du voyage
        'nombre_personnes',
        'nombre_chambres',
        'type_chambre',
        'ville_depart',

        // Options
        'assurance',
        'visa',
        'transport_local',
        'guide_prive',

        // Préférences alimentaires
        'regime_alimentaire',
        'regime_alimentaire_autre',

        // Santé
        'probleme_sante',
        'informations_medicales',

        // Paiement
        'prix_total',
        'acompte',
        'mode_paiement',
        'reference_paiement',
        'stripe_session_id',
        'payment_link_expires_at',
        'payment_status',
        'payment_method',
        'transaction_id',
        'payment_details',

        // Notes
        'notes_pelerin',
        'notes_agent',

        // Détails du vol
        'numero_vol_depart',
        'numero_vol_retour',
        'heure_depart',
        'heure_retour',
        'terminal_depart',
        'terminal_retour',

        // Rendez-vous
        'lieu_rendez_vous',
        'heure_rendez_vous',

        // Contact d'urgence
        'contact_urgence_nom',
        'contact_urgence_telephone',

        // Informations supplémentaires
        'informations_supplementaires'
    ];

    protected $casts = [
        'date_naissance' => 'date',
        'passeport_expiration' => 'date',
        'date_depart' => 'date',
        'date_retour' => 'date',
        'date_confirmation' => 'datetime',
        'date_annulation' => 'datetime',
        'assurance' => 'boolean',
        'visa' => 'boolean',
        'transport_local' => 'boolean',
        'guide_prive' => 'boolean',
        'probleme_sante' => 'boolean',
        'prix_total' => 'decimal:2',
        'group_id' => 'integer',
        'acompte' => 'decimal:2',
        'nombre_personnes' => 'integer',
        'nombre_chambres' => 'integer',
        'payment_link_expires_at' => 'datetime',
        'payment_details' => 'array'
    ];

    protected $appends = [
        'montant_restant',
        'statut_libelle',
        'statut_paiement_libelle'
    ];

    // ============ RELATIONS ============

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function pack()
    {
        return $this->belongsTo(Pack::class);
    }

    public function documents()
    {
        return $this->hasMany(ReservationDocument::class);
    }

public function groupe()
{
    return $this->belongsTo(Groupe::class, 'group_id'); // <-- spécifier la clé étrangère
}

    // ============ SCOPES ============

    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    public function scopeConfirmees($query)
    {
        return $query->where('statut', 'confirmee');
    }

    public function scopeAnnulees($query)
    {
        return $query->where('statut', 'annulee');
    }

    public function scopeTerminees($query)
    {
        return $query->where('statut', 'terminee');
    }

    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    public function scopeOfPelerin($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeOfAgent($query, $agentId)
    {
        return $query->whereHas('pack', function($q) use ($agentId) {
            $q->where('user_id', $agentId);
        });
    }

    // ============ ACCESSORS ============

    public function getMontantRestantAttribute()
    {
        return ($this->prix_total ?? 0) - ($this->acompte ?? 0);
    }

    public function getStatutLibelleAttribute()
    {
        $labels = [
            'en_attente' => 'En attente de confirmation',
            'confirmee' => 'Confirmée',
            'en_cours' => 'Voyage en cours',
            'terminee' => 'Terminée',
            'annulee' => 'Annulée'
        ];
        return $labels[$this->statut] ?? $this->statut;
    }

    public function getStatutPaiementLibelleAttribute()
    {
        $labels = [
            'en_attente' => 'En attente de paiement',
            'partiel' => 'Acompte versé',
            'paye' => 'Payé',
            'rembourse' => 'Remboursé'
        ];
        return $labels[$this->statut_paiement] ?? $this->statut_paiement;
    }

    public function getNomCompletAttribute()
    {
        return trim($this->prenom . ' ' . $this->nom);
    }

    // ============ MUTATORS ============

    public function setTelephoneAttribute($value)
    {
        $this->attributes['telephone'] = preg_replace('/[^0-9+]/', '', $value);
    }

    public function setPasseportNumeroAttribute($value)
    {
        $this->attributes['passeport_numero'] = $value ? strtoupper($value) : null;
    }

    public function setCodePostalAttribute($value)
    {
        $this->attributes['code_postal'] = $value ? preg_replace('/[^0-9]/', '', $value) : null;
    }

    // ============ MÉTHODES ============

    public static function generateUniqueCode(): string
    {
        $prefix = 'OMRA';
        $date = now()->format('Ymd');
        $random = strtoupper(substr(md5(uniqid()), 0, 6));
        $code = $prefix . '-' . $date . '-' . $random;

        while (self::where('code_reservation', $code)->exists()) {
            $random = strtoupper(substr(md5(uniqid()), 0, 6));
            $code = $prefix . '-' . $date . '-' . $random;
        }

        return $code;
    }

    public function confirmer(?string $notes = null): bool
    {
        $this->statut = 'confirmee';
        $this->date_confirmation = now();
        $this->notes_agent = $notes ?? $this->notes_agent;

        if ($this->statut_paiement === 'en_attente') {
            $this->statut_paiement = 'partiel';
        }

        return $this->save();
    }

    public function annuler(?string $motif = null): bool
    {
        $this->statut = 'annulee';
        $this->date_annulation = now();
        $this->notes_agent = $motif ?? $this->notes_agent;
        return $this->save();
    }

    public function marquerPaye(string $modePaiement, ?string $reference = null): bool
    {
        $this->statut_paiement = 'paye';
        $this->mode_paiement = $modePaiement;
        $this->reference_paiement = $reference ?? $this->reference_paiement;
        $this->acompte = $this->prix_total;
        return $this->save();
    }

    public function ajouterAcompte(float $montant, string $modePaiement, ?string $reference = null): bool
    {
        $this->acompte = ($this->acompte ?? 0) + $montant;
        $this->mode_paiement = $modePaiement;
        $this->reference_paiement = $reference ?? $this->reference_paiement;

        if ($this->acompte >= $this->prix_total) {
            $this->statut_paiement = 'paye';
        } else {
            $this->statut_paiement = 'partiel';
        }

        return $this->save();
    }

    public function isModifiable(): bool
    {
        return in_array($this->statut, ['en_attente', 'confirmee']);
    }

    public function isAnnulable(): bool
    {
        return in_array($this->statut, ['en_attente', 'confirmee']);
    }

    public function getDetailsArray(): array
    {
        return [
            'id' => $this->id,
            'code_reservation' => $this->code_reservation,
            'statut' => $this->statut,
            'statut_libelle' => $this->statut_libelle,
            'statut_paiement' => $this->statut_paiement,
            'statut_paiement_libelle' => $this->statut_paiement_libelle,
            'date_depart' => $this->date_depart,
            'date_retour' => $this->date_retour,
            'ville_depart' => $this->ville_depart,
            'nombre_personnes' => $this->nombre_personnes,
            'prix_total' => $this->prix_total,
            'acompte' => $this->acompte,
            'montant_restant' => $this->montant_restant,
            'mode_paiement' => $this->mode_paiement,
            'pack' => $this->pack ? [
                'id' => $this->pack->id,
                'titre' => $this->pack->titre,
                'prix' => $this->pack->prix
            ] : null,
            'numero_vol_depart' => $this->numero_vol_depart,
            'heure_depart' => $this->heure_depart,
            'terminal_depart' => $this->terminal_depart,
            'lieu_rendez_vous' => $this->lieu_rendez_vous,
            'heure_rendez_vous' => $this->heure_rendez_vous
        ];
    }
}
