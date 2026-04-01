<?php
// database/seeders/AllUsersSeeder.php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AllUsersSeeder extends Seeder
{
    public function run()
    {
        // Supprimer les anciens utilisateurs de test
        User::whereIn('email', [
            'pelerin@omraconnect.com',
            'agent@omraconnect.com',
            'admin@omraconnect.com'
        ])->delete();
        
        // Créer un pèlerin
        User::create([
            'prenom' => 'Pèlerin',
            'nom' => 'Test',
            'email' => 'pelerin@omraconnect.com',
            'password' => Hash::make('Pelerin@2024'),
            'telephone' => '+21612345677',
            'role' => 'pelerin',
            'is_verified' => true,
            'active' => true,
            'civilite' => 'Monsieur',
            'adresse' => '123 Rue du Pèlerin',
            'ville' => 'Tunis',
            'pays' => 'Tunisie',
            'nationalite' => 'Tunisienne'
        ]);
        
        // Créer un agent
        User::create([
            'prenom' => 'Agent',
            'nom' => 'Test',
            'email' => 'agent@omraconnect.com',
            'password' => Hash::make('Agent@2024'),
            'telephone' => '+21612345679',
            'role' => 'agent',
            'agence' => 'Agence Omra Test',
            'access_code' => 'AGENT2024',
            'is_verified' => true,  // ✅ Directement validé
            'active' => true,
            'civilite' => 'Monsieur',
            'adresse' => '123 Rue de l\'Agence',
            'ville' => 'Tunis',
            'pays' => 'Tunisie'
        ]);
        
        // Créer un admin
        User::create([
            'prenom' => 'Super',
            'nom' => 'Admin',
            'email' => 'admin@omraconnect.com',
            'password' => Hash::make('Admin@2024'),
            'telephone' => '+21612345678',
            'role' => 'admin',
            'access_code' => 'ADMIN2024',
            'is_verified' => true,
            'active' => true,
            'civilite' => 'Monsieur',
            'adresse' => 'Administration',
            'ville' => 'Tunis',
            'pays' => 'Tunisie'
        ]);
        
        $this->command->info('✅ Tous les comptes de test ont été créés avec succès !');
        $this->command->info('');
        $this->command->info('📧 Pèlerin: pelerin@omraconnect.com / Pelerin@2024');
        $this->command->info('📧 Agent: agent@omraconnect.com / Agent@2024');
        $this->command->info('📧 Admin: admin@omraconnect.com / Admin@2024');
        $this->command->info('');
        $this->command->info('🎯 Tous les comptes sont directement actifs et peuvent se connecter.');
    }
}