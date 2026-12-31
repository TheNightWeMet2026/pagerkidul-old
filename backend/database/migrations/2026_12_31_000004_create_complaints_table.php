<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 32)->unique();
            $table->string('reporter_name', 120);
            $table->string('hamlet_name', 120);
            $table->string('category', 100);
            $table->string('subject', 200);
            $table->text('message');
            $table->string('phone', 40)->nullable();
            $table->string('status', 32)->default('baru');
            $table->text('admin_notes')->nullable();
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('complaints');
    }
};
