<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistoriqueRecompense extends Model
{
    protected $fillable = ['user_id', 'recompense_id', 'points_depenses'];

    // Un échange appartient à un utilisateur
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Un échange appartient à une récompense
    public function recompenses()
    {
        return $this->belongsTo(Recompense::class);
    }
}
