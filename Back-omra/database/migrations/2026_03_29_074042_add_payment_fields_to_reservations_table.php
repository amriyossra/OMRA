<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
  public function up()
{
    Schema::table('reservations', function (Blueprint $table) {
        $table->string('stripe_session_id')->nullable()->unique(); // ID session Stripe
        $table->timestamp('payment_link_expires_at')->nullable();
        $table->string('payment_status')->default('pending'); // pending, completed, failed
        $table->string('payment_method')->nullable();
        $table->string('transaction_id')->nullable();
        $table->json('payment_details')->nullable();
    });
}

public function down()
{
    Schema::table('reservations', function (Blueprint $table) {
        $table->dropColumn(['stripe_session_id', 'payment_link_expires_at', 'payment_status', 'payment_method', 'transaction_id', 'payment_details']);
    });
}
};
