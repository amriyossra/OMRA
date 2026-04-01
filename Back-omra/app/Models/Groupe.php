<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


class Groupe extends Model
{
    use HasFactory;

    protected $table = 'groupes';

    protected $fillable = [
        'agent_id',
        'pack_id',
        'nom_groupe',
        'date_depart',
        'nb_max_pelerins',
        'statut'
    ];

    protected $casts = [
        'date_depart' => 'date',
        'nb_max_pelerins' => 'integer',
    ];

    public function agent()
    {
        return $this->belongsTo(User::class, 'agent_id');
    }

    public function pack()
    {
        return $this->belongsTo(Pack::class);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'group_id');
    }

    // Nombre de pèlerins actuellement réservés
    public function getNbPelerinsActuelsAttribute()
    {
        return $this->reservations()->count();
    }

    // Vérifier si le groupe peut encore accepter des réservations
    public function hasPlace(): bool
    {
        return $this->nb_pelerins_actuels < $this->nb_max_pelerins;
    }

    // Vérifier si le groupe est complet
    public function isFull(): bool
    {
        return $this->nb_pelerins_actuels >= $this->nb_max_pelerins;
    }
}
