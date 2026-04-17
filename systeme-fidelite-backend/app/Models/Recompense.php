<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Recompense extends Model
{
    protected $fillable = ['nom', 'description', 'cout_points', 'stock', 'est_active'];

    // Une récompense a plusieurs échanges
    public function redemptions()
    {
        return $this->hasMany(HistoriqueRecompense::class);
    }
}
