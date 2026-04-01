<?php
// database/migrations/2024_01_01_000000_create_users_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            
            // Informations de base
            $table->string('civilite')->nullable();
            $table->string('prenom');
            $table->string('nom');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('telephone');
            $table->enum('role', ['pelerin', 'agent', 'admin'])->default('pelerin');
            
            // Champs pour pèlerin
            $table->string('adresse')->nullable();
            $table->string('ville')->nullable();
            $table->string('pays')->nullable();
            $table->string('code_postal')->nullable();
            $table->date('date_naissance')->nullable();
            $table->string('nationalite')->nullable();
            
            // Champs pour agent
            $table->string('nom_agence')->nullable();
            $table->string('access_code')->nullable();
            $table->boolean('is_verified')->default(false);
            
            // Statut du compte
            $table->boolean('active')->default(true);
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};