<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Supprimer l'ancienne table si elle existe
        Schema::dropIfExists('packs');
        
        // Créer la nouvelle table avec tous les champs
        Schema::create('packs', function (Blueprint $table) {
            $table->id();
            
            // === RELATIONS ===
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Lien avec l'agent
            
            // === INFORMATIONS DE BASE ===
            $table->string('titre');
            $table->text('description');
            $table->decimal('prix', 10, 2);
            $table->integer('duree');
            $table->string('category')->default('eco'); // eco, confort, premium, ramadan
            $table->boolean('disponible')->default(true);
            
            // === HÉBERGEMENT ===
            $table->string('hotel'); // Texte combiné pour l'affichage
            $table->string('hotel_makkah')->nullable(); // niveau: standard, confort, premium, luxe
            $table->string('hotel_medina')->nullable(); // niveau: standard, confort, premium, luxe
            $table->string('type_chambre')->default('double'); // simple, double, triple, quadruple, suite
            $table->string('vue')->nullable(); // standard, ville, haram
            $table->boolean('chambres_communicantes')->default(false);
            
            // === TRANSPORT ===
            $table->string('transport'); // Avion économique, Avion confort, Avion affaires, Vol direct, Bus VIP
            
            // === SERVICES INCLUS (colonnes séparées) ===
            $table->boolean('visa')->default(true);
            $table->boolean('assurance')->default(false);
            $table->boolean('transport_local')->default(false);
            $table->boolean('guide_prive')->default(false);
            $table->boolean('repas_inclus')->default(false);
            $table->boolean('zamzam')->default(false);
            $table->boolean('sim_card')->default(false);
            $table->boolean('accompagnateur')->default(false);
            $table->boolean('visites')->default(false);
            
            // === SERVICES INCLUS (texte complet pour compatibilité) ===
            $table->text('services')->nullable(); // Texte formaté des services
            
            // === STATISTIQUES ===
            $table->integer('reservations')->default(0);
            $table->integer('reservation_trend')->default(0);
            
            // === TIMESTAMPS ===
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('packs');
    }
};