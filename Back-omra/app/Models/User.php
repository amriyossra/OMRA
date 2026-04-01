<?php
// app/Models/User.php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, SoftDeletes;

    protected $table = 'users';

    protected $fillable = [
        'civilite',
        'prenom',
        'nom',
        'email',
        'password',
        'telephone',
        'role',
        'adresse',
        'ville',
        'pays',
        'code_postal',
        'date_naissance',
        'nationalite',
        'nom_agence',     // ← CHANGER ICI: nom_agence au lieu de agence
        'access_code',
        'is_verified',
        'active',
        'delegation',
        'gouvernorat',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'is_verified' => 'boolean',
        'active' => 'boolean',
        'date_naissance' => 'date',
    ];

    // Relations
    public function reservations()
    {
        return $this->hasMany(Reservation::class, 'user_id');
    }

    public function demandesPersonnalisees()
    {
        return $this->hasMany(DemandePersonnalisee::class);
    }

    public function testimonials()
    {
        return $this->hasMany(Testimonial::class);
    }

    public function packs()
    {
        return $this->hasMany(Pack::class, 'user_id');
    }

    public function sentNotifications()
    {
        return $this->morphMany(Notification::class, 'sender');
    }

    public function receivedNotifications()
    {
        return $this->morphMany(Notification::class, 'receiver');
    }

    // Helper methods
    public function isPelerin()
    {
        return $this->role === 'pelerin';
    }

    public function isAgent()
    {
        return $this->role === 'agent';
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    public function getNomCompletAttribute()
    {
        return trim($this->prenom . ' ' . $this->nom);
    }
}