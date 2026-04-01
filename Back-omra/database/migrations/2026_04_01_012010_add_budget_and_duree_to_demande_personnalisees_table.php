<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('demande_personnalisees', function (Blueprint $table) {
            $table->decimal('budget_min', 10, 2)->nullable()->after('budget');
            $table->decimal('budget_max', 10, 2)->nullable()->after('budget_min');
            $table->integer('duree')->nullable()->after('budget_max');
        });
    }

    public function down(): void
    {
        Schema::table('demande_personnalisees', function (Blueprint $table) {
            $table->dropColumn(['budget_min', 'budget_max', 'duree']);
        });
    }
};
