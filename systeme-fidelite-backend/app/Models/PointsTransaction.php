<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PointsTransaction extends Model
{
    protected $fillable = ['user_id', 'points', 'raison'];

    // Relation : une transaction appartient à un utilisateur
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
