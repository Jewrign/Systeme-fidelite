<?php

namespace App\Http\Controllers;

use App\Models\Recompense;
use App\Models\HistoriqueRecompense;
use App\Models\PointsTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RecompenseController extends Controller
{
    /**
     * Lister toutes les récompenses disponibles
     */
    public function index()
    {
        $rewards = Recompense::where('est_active', true)
            ->where('stock', '>', 0)
            ->orderBy('cout_points', 'asc')
            ->get();

        return response()->json([
            'rewards' => $rewards,
        ]);
    }

    /**
     * Échanger une récompense contre des points
     */
    public function redeem(Request $request, $id)
    {
        // 1. Trouver la récompense
        $reward = Recompense::findOrFail($id);

        // 2. Vérifier que la récompense est active et en stock
        if (! $reward->est_active || $reward->stock <= 0) {
            return response()->json([
                'message' => 'Cette récompense n\'est plus disponible.',
            ], 400);
        }

        // 3. Calculer le solde actuel de l'utilisateur
        $user    = $request->user();
        $balance = $user->pointsTransactions()->sum('points');

        // 4. Vérifier que l'utilisateur a assez de points
        if ($balance < $reward->cout_points) {
            return response()->json([
                'message' => 'Points insuffisants.',
                'balance' => $balance,
                'required' => $reward->cout_points,
            ], 400);
        }

        // 5. Tout faire dans une transaction DB (sécurité)
        DB::transaction(function () use ($user, $reward) {

            // Déduire les points (valeur négative)
            PointsTransaction::create([
                'user_id' => $user->id,
                'points'  => -$reward->cout_points,
                'raison'  => 'Échange : ' . $reward->name,
            ]);

            // Enregistrer l'échange
            HistoriqueRecompense::create([
                'user_id'      => $user->id,
                'recompense_id'    => $reward->id,
                'points_depenses' => $reward->cout_points,
            ]);

            // Décrémenter le stock
            $reward->decrement('stock');
        });

        // 6. Nouveau solde après échange
        $newBalance = $user->pointsTransactions()->sum('points');

        return response()->json([
            'message'     => 'Récompense échangée avec succès !',
            'reward'      => $reward->nom,
            'points_depenses' => $reward->cout_points,
            'new_balance' => $newBalance,
        ]);
    }

    /**
     * Historique des échanges de l'utilisateur
     */
    public function myRedemptions(Request $request)
    {
        $redemptions = $request->user()
            ->redemptions()
            ->with('reward') // charge les détails de la récompense
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'redemptions' => $redemptions,
        ]);
    }
}
