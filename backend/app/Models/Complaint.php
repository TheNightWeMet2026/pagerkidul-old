<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    protected $fillable = [
        'ticket_code',
        'reporter_name',
        'hamlet_name',
        'category',
        'subject',
        'message',
        'phone',
        'status',
        'admin_notes',
    ];
}
