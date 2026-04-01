<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Vérifier et ajouter les colonnes manquantes au lieu de les supprimer
            if (!Schema::hasColumn('users', 'ville')) {
                $table->string('ville')->nullable();
            }
            
            if (!Schema::hasColumn('users', 'pays')) {
                $table->string('pays')->nullable();
            }
            
            if (!Schema::hasColumn('users', 'code_postal')) {
                $table->string('code_postal')->nullable();
            }
            
            // Ajouter les nouvelles colonnes si elles n'existent pas
            if (!Schema::hasColumn('users', 'delegation')) {
                $table->string('delegation')->nullable();
            }
            
            if (!Schema::hasColumn('users', 'gouvernorat')) {
                $table->string('gouvernorat')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['delegation', 'gouvernorat']);
        });
    }
};