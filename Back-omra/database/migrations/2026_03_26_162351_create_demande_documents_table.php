<?php
// database/migrations/2024_01_01_000002_create_demande_documents_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Vérifier si la table existe déjà
        if (Schema::hasTable('demande_documents')) {
            // Ajouter la colonne demande_id si elle n'existe pas
            if (!Schema::hasColumn('demande_documents', 'demande_id')) {
                Schema::table('demande_documents', function (Blueprint $table) {
                    $table->foreignId('demande_id')->after('id')->constrained('demande_personnalisees')->onDelete('cascade');
                });
            }
            return;
        }
        
        // Créer la table si elle n'existe pas
        Schema::create('demande_documents', function (Blueprint $table) {
            $table->id();
            
            // Relation avec la demande personnalisée
            $table->foreignId('demande_id')
                  ->constrained('demande_personnalisees')
                  ->onDelete('cascade');
            
            // Informations du document
            $table->string('type'); // passeport, photo, visa, certificat_medical, assurance
            $table->string('original_name')->nullable();
            $table->string('file_name');
            $table->string('file_path');
            $table->string('file_type')->nullable();
            $table->integer('file_size')->nullable();
            
            // Métadonnées
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();
            $table->string('status')->default('en_attente'); // en_attente, valide, refuse
            
            // Validation
            $table->timestamp('validated_at')->nullable();
            $table->unsignedBigInteger('validated_by')->nullable();
            $table->text('validation_comment')->nullable();
            
            // Versionnement
            $table->integer('version')->default(1);
            
            $table->timestamps();
            $table->softDeletes();
            
            // Index
            $table->index('demande_id');
            $table->index('type');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demande_documents');
    }
};