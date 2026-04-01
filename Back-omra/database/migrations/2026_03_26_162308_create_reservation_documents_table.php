<?php
// database/migrations/2024_01_01_000001_create_reservation_documents_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservation_documents', function (Blueprint $table) {
            $table->id();
            
            // Relation avec la réservation
            $table->foreignId('reservation_id')
                  ->constrained('reservations')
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
            $table->index('reservation_id');
            $table->index('type');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservation_documents');
    }
};