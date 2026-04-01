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
        Schema::create('demande_personnalisees', function (Blueprint $table) {
            $table->id();
            
            // Relation avec l'utilisateur
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // Informations personnelles
            $table->string('nom');
            $table->string('prenom');
            $table->string('email');
            $table->string('telephone');
            $table->date('date_naissance');
            $table->string('lieu_naissance');
            $table->string('nationalite');
            
            // Passeport
            $table->string('passeport_numero');
            $table->date('passeport_expiration');
            
            // Adresse
            $table->string('adresse');
            $table->string('code_postal');
            $table->string('ville');
            $table->string('pays');
            
            // Détails réservation
            $table->integer('nombre_personnes');
            $table->integer('nombre_chambres')->default(1);
            $table->string('type_chambre');
            $table->date('date_depart')->nullable();
            $table->date('date_retour')->nullable();
            $table->string('ville_depart')->nullable();
            
            // Options
            $table->boolean('assurance')->default(false);
            $table->boolean('visa')->default(false);
            $table->boolean('transport_local')->default(true);
            $table->boolean('guide_prive')->default(false);
            
            // Hébergement
            $table->string('hotel_makkah')->nullable();
            $table->string('hotel_medina')->nullable();
            $table->boolean('repas_inclus')->default(false);
            $table->boolean('zamzam')->default(false);
            
            // Préférences alimentaires
            $table->string('regime_alimentaire')->default('normal');
            $table->string('regime_alimentaire_autre')->nullable();
            
            // Santé
            $table->boolean('probleme_sante')->default(false);
            $table->text('informations_medicales')->nullable();
            
            // Informations du pack
            $table->string('pack_titre');
            $table->decimal('pack_prix', 10, 2);
            $table->integer('pack_duree');
            $table->string('pack_hotel')->nullable();
            $table->string('pack_transport')->nullable();
            
            // Prix
            $table->decimal('prix_total', 10, 2);
            $table->decimal('acompte', 10, 2)->default(0);
            $table->string('mode_paiement');
            $table->string('statut_paiement')->default('en_attente');
            
            // Notes
            $table->text('notes_pelerin')->nullable();
            $table->string('code_reservation')->unique();
            $table->text('demandes_speciales')->nullable();
            
            // Budget
            $table->decimal('budget', 10, 2)->nullable();
            
            // Statut
            $table->enum('statut', ['en_attente', 'traitee', 'convertie', 'refusee'])->default('en_attente');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('demande_personnalisees');
    }
};