<?php
// database/migrations/2024_01_01_000000_create_notifications_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            
            // Expéditeur (polymorphique)
            $table->unsignedBigInteger('sender_id')->nullable();
            $table->string('sender_type')->nullable();
            
            // Destinataire (polymorphique)
            $table->unsignedBigInteger('receiver_id');
            $table->string('receiver_type');
            
            // Contenu
            $table->string('type')->default('info');
            $table->text('message');
            $table->json('metadata')->nullable();
            
            // Statut
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            // Index
            $table->index(['receiver_id', 'receiver_type']);
            $table->index(['sender_id', 'sender_type']);
            $table->index('type');
            $table->index('is_read');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};