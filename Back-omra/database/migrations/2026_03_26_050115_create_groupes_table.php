<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('groupes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained('users')->onDelete('cascade'); // l'agent qui crée le groupe
            $table->foreignId('pack_id')->constrained('packs')->onDelete('cascade');
            $table->string('nom_groupe');
            $table->date('date_depart')->nullable();
            $table->integer('nb_max_pelerins')->default(20);
            $table->enum('statut', ['actif', 'complet', 'ferme'])->default('actif');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('groupes');
    }
};
