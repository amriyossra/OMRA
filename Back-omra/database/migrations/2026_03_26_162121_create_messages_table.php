<?php
// database/migrations/2024_01_01_000000_create_messages_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateMessagesTable extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('messages')) {
            Schema::create('messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('sender_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('receiver_id')->constrained('users')->onDelete('cascade');
                $table->foreignId('reservation_id')->nullable()->constrained('reservations')->onDelete('cascade');
                $table->text('message');
                $table->string('subject')->nullable();
                $table->boolean('is_read')->default(false);
                $table->timestamp('read_at')->nullable();
                $table->timestamps();
                
                $table->index(['sender_id', 'receiver_id']);
                $table->index('is_read');
                $table->index('created_at');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('messages');
    }
}