<?php
// database/migrations/2024_01_01_000001_add_missing_columns_to_users.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'civilite')) {
                $table->string('civilite')->nullable()->after('id');
            }
            if (!Schema::hasColumn('users', 'role')) {
                $table->enum('role', ['pelerin', 'agent', 'admin'])->default('pelerin')->after('telephone');
            }
            // ← IMPORTANT: Utiliser nom_agence pas agence
            if (!Schema::hasColumn('users', 'nom_agence')) {
                $table->string('nom_agence')->nullable()->after('role');
            }
            // Si t'as déjà agence, rename le
            if (Schema::hasColumn('users', 'agence') && !Schema::hasColumn('users', 'nom_agence')) {
                $table->renameColumn('agence', 'nom_agence');
            }
            if (!Schema::hasColumn('users', 'access_code')) {
                $table->string('access_code')->nullable()->after('nom_agence');
            }
            if (!Schema::hasColumn('users', 'is_verified')) {
                $table->boolean('is_verified')->default(true)->after('access_code');  // ← default true
            }
            if (!Schema::hasColumn('users', 'active')) {
                $table->boolean('active')->default(true)->after('is_verified');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'civilite', 'role', 'nom_agence', 
                'access_code', 'is_verified', 'active'
            ]);
        });
    }
};