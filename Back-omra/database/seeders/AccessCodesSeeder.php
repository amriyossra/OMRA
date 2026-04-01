<?php
// database/seeders/AccessCodesSeeder.php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class AccessCodesSeeder extends Seeder
{
    public function run(): void
    {
        // Créer un admin par défaut
        User::create([
            'prenom' => 'Super',
            'nom' => 'Admin',
            'email' => 'admin@omraconnect.com',
            'password' => bcrypt('Admin@2024'),
            'telephone' => '+21612345678',
            'role' => 'admin',
            'access_code' => 'ADMIN2024',
            'is_verified' => true,
            'active' => true
        ]);

        // Créer quelques agents par défaut
        User::create([
            'prenom' => 'Agent',
            'nom' => 'Test',
            'email' => 'agent@omraconnect.com',
            'password' => bcrypt('Agent@2024'),
            'telephone' => '+21612345679',
            'role' => 'agent',
            'agence' => 'Agence Test',
            'access_code' => 'AGENT2024',
            'is_verified' => true,
            'active' => true
        ]);
    }
}