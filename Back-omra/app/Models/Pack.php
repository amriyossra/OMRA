<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pack extends Model
{
    use HasFactory;

    /**
     * Le nom de la table associée au modèle.
     *
     * @var string
     */
    protected $table = 'packs';

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'titre',
        'description',
        'prix',
        'duree',
        'category',
        'disponible',
        'hotel',
        'hotel_makkah',
        'hotel_medina',
        'transport',
        'type_chambre',
        'vue',
        'chambres_communicantes',
        'assurance',
        'visa',
        'transport_local',
        'guide_prive',
        'repas_inclus',
        'zamzam',
        'sim_card',
        'accompagnateur',
        'visites',
        'services',
        'reservations',
        'reservation_trend'
    ];

    /**
     * Les attributs qui doivent être castés.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'prix' => 'decimal:2',
        'duree' => 'integer',
        'disponible' => 'boolean',
        'chambres_communicantes' => 'boolean',
        'assurance' => 'boolean',
        'visa' => 'boolean',
        'transport_local' => 'boolean',
        'guide_prive' => 'boolean',
        'repas_inclus' => 'boolean',
        'zamzam' => 'boolean',
        'sim_card' => 'boolean',
        'accompagnateur' => 'boolean',
        'visites' => 'boolean',
        'reservations' => 'integer',
        'reservation_trend' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Les attributs par défaut.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'disponible' => true,
        'visa' => true,
        'assurance' => false,
        'transport_local' => false,
        'guide_prive' => false,
        'repas_inclus' => false,
        'zamzam' => false,
        'sim_card' => false,
        'accompagnateur' => false,
        'visites' => false,
        'chambres_communicantes' => false,
        'type_chambre' => 'double',
        'vue' => 'standard',
        'reservations' => 0,
        'reservation_trend' => 0
    ];

    /**
     * Relation avec l'utilisateur (agent qui a créé le pack)
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Relation avec les réservations
     */
    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'pack_id');
    }

    /**
     * Relation avec les demandes personnalisées
     */
    public function demandesPersonnalisees()
    {
        return $this->hasMany(DemandePersonnalisee::class, 'pack_id');
    }

    /**
     * Scope pour les packs disponibles
     */
    public function scopeDisponible($query)
    {
        return $query->where('disponible', true);
    }

    /**
     * Scope pour les packs par catégorie
     */
    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Scope pour les packs par budget
     */
    public function scopeByBudget($query, $min, $max)
    {
        return $query->whereBetween('prix', [$min, $max]);
    }

    /**
     * Scope pour les packs par durée
     */
    public function scopeByDuree($query, $duree)
    {
        return $query->where('duree', $duree);
    }

    /**
     * Vérifier si le pack est disponible
     */
    public function isDisponible(): bool
    {
        return $this->disponible === true;
    }

    /**
     * Obtenir le prix formaté
     */
    public function getPrixFormateAttribute(): string
    {
        return number_format($this->prix, 0, ',', ' ') . ' TND';
    }

    /**
     * Obtenir la catégorie en français
     */
    public function getCategoryLabelAttribute(): string
    {
        $labels = [
            'eco' => 'Économique',
            'confort' => 'Confort',
            'premium' => 'Premium',
            'ramadan' => 'Ramadan'
        ];
        return $labels[$this->category] ?? $this->category;
    }

    /**
     * Obtenir le niveau d'hôtel à La Mecque
     */
    public function getHotelMakkahLabelAttribute(): string
    {
        $labels = [
            'standard' => '⭐ Standard (500m-1km)',
            'confort' => '⭐⭐ Confort (300-500m)',
            'premium' => '⭐⭐⭐ Premium (moins de 300m)',
            'luxe' => '⭐⭐⭐⭐ Luxe (moins de 100m)'
        ];
        return $labels[$this->hotel_makkah] ?? $this->hotel_makkah;
    }

    /**
     * Obtenir le niveau d'hôtel à Médine
     */
    public function getHotelMedinaLabelAttribute(): string
    {
        $labels = [
            'standard' => '⭐ Standard (500m-1km)',
            'confort' => '⭐⭐ Confort (300-500m)',
            'premium' => '⭐⭐⭐ Premium (moins de 300m)',
            'luxe' => '⭐⭐⭐⭐ Luxe (moins de 100m)'
        ];
        return $labels[$this->hotel_medina] ?? $this->hotel_medina;
    }

    /**
     * Obtenir le type de chambre en français
     */
    public function getTypeChambreLabelAttribute(): string
    {
        $labels = [
            'simple' => 'Chambre simple (1 personne)',
            'double' => 'Chambre double (2 personnes)',
            'triple' => 'Chambre triple (3 personnes)',
            'quadruple' => 'Chambre quadruple (4 personnes)',
            'suite' => 'Suite familiale (4-6 personnes)'
        ];
        return $labels[$this->type_chambre] ?? $this->type_chambre;
    }

    /**
     * Obtenir la liste des services inclus
     */
    public function getServicesListAttribute(): array
    {
        $services = [];
        
        if ($this->visa) $services[] = 'Visa Omra';
        if ($this->assurance) $services[] = 'Assurance voyage';
        if ($this->transport_local) $services[] = 'Transport local';
        if ($this->guide_prive) $services[] = 'Guide privé';
        if ($this->repas_inclus) $services[] = 'Repas inclus';
        if ($this->zamzam) $services[] = 'Eau Zamzam';
        if ($this->sim_card) $services[] = 'Carte SIM locale';
        if ($this->accompagnateur) $services[] = 'Accompagnateur dédié';
        if ($this->visites) $services[] = 'Visites guidées';
        
        return $services;
    }

    /**
     * Obtenir le nombre total de réservations
     */
    public function getTotalReservationsAttribute(): int
    {
        return $this->reservations()->count();
    }

    /**
     * Incrémenter le compteur de réservations
     */
    public function incrementReservations(): void
    {
        $this->increment('reservations');
        $this->save();
    }

    /**
     * Décrémenter le compteur de réservations
     */
    public function decrementReservations(): void
    {
        $this->decrement('reservations');
        $this->save();
    }

    /**
     * Vérifier si le pack est populaire (plus de 10 réservations)
     */
    public function isPopulaire(): bool
    {
        return $this->reservations >= 10;
    }

    /**
     * Obtenir la note moyenne des avis (via les réservations)
     */
    public function getNoteMoyenneAttribute(): float
    {
        $testimonials = $this->reservations()
            ->whereHas('testimonial')
            ->with('testimonial')
            ->get()
            ->pluck('testimonial')
            ->filter();
        
        if ($testimonials->isEmpty()) {
            return 0;
        }
        
        return $testimonials->avg('rating');
    }

    /**
     * Obtenir le nombre d'avis
     */
    public function getNombreAvisAttribute(): int
    {
        return $this->reservations()
            ->whereHas('testimonial')
            ->count();
    }

    /**
     * Boot du modèle
     */
    protected static function boot()
    {
        parent::boot();
        
        // Événement de création
        static::creating(function ($pack) {
            // S'assurer que le champ services est rempli
            if (empty($pack->services)) {
                $services = [];
                if ($pack->visa) $services[] = '• Visa Omra inclus';
                if ($pack->assurance) $services[] = '• Assurance voyage';
                if ($pack->transport_local) $services[] = '• Transport local';
                if ($pack->guide_prive) $services[] = '• Guide privé francophone';
                if ($pack->repas_inclus) $services[] = '• Repas inclus';
                if ($pack->zamzam) $services[] = '• Eau Zamzam';
                if ($pack->sim_card) $services[] = '• Carte SIM locale';
                if ($pack->accompagnateur) $services[] = '• Accompagnateur dédié';
                if ($pack->visites) $services[] = '• Visites guidées';
                $pack->services = implode("\n", $services);
            }
            
            // S'assurer que le champ hotel est rempli
            if (empty($pack->hotel)) {
                $hotelMakkah = $pack->getHotelMakkahLabelAttribute();
                $hotelMedina = $pack->getHotelMedinaLabelAttribute();
                $pack->hotel = $hotelMakkah . ' / ' . $hotelMedina;
            }
        });
        
        // Événement de mise à jour
        static::updating(function ($pack) {
            // Mettre à jour le champ hotel si les niveaux d'hôtel ont changé
            if ($pack->isDirty('hotel_makkah') || $pack->isDirty('hotel_medina')) {
                $hotelMakkah = $pack->getHotelMakkahLabelAttribute();
                $hotelMedina = $pack->getHotelMedinaLabelAttribute();
                $pack->hotel = $hotelMakkah . ' / ' . $hotelMedina;
            }
            
            // Mettre à jour le champ services si les services ont changé
            if ($pack->isDirty(['visa', 'assurance', 'transport_local', 'guide_prive', 'repas_inclus', 'zamzam', 'sim_card', 'accompagnateur', 'visites'])) {
                $services = [];
                if ($pack->visa) $services[] = '• Visa Omra inclus';
                if ($pack->assurance) $services[] = '• Assurance voyage';
                if ($pack->transport_local) $services[] = '• Transport local';
                if ($pack->guide_prive) $services[] = '• Guide privé francophone';
                if ($pack->repas_inclus) $services[] = '• Repas inclus';
                if ($pack->zamzam) $services[] = '• Eau Zamzam';
                if ($pack->sim_card) $services[] = '• Carte SIM locale';
                if ($pack->accompagnateur) $services[] = '• Accompagnateur dédié';
                if ($pack->visites) $services[] = '• Visites guidées';
                $pack->services = implode("\n", $services);
            }
        });
    }
}