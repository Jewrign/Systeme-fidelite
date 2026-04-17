<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Recompense;
use App\Models\RegleFidelite;
use App\Models\PointsTransaction;
use App\Models\HistoriqueRecompense;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /**
     * Tableau de bord — statistiques générales
     */
    public function stats()
    {
        return response()->json([
            'total_clients'       => User::where('role', 'client')->count(),
            'total_points_issued' => PointsTransaction::where('points', '>', 0)->sum('points'),
            'total_points_spent'  => abs(PointsTransaction::where('points', '<', 0)->sum('points')),
            'total_redemptions'   => HistoriqueRecompense::count(),
            'top_rewards'         => Recompense::withCount('redemptions')
                ->orderBy('redemptions_count', 'desc')
                ->take(5)
                ->get(),
        ]);
    }

    /**
     * Lister tous les clients avec leur solde
     */
    public function clients()
    {
        $clients = User::where('role', 'client')
            ->withSum('pointsTransactions', 'points')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                return [
                    'id'      => $user->id,
                    'nom'    => $user->name,
                    'email'   => $user->email,
                    'balance' => $user->points_transactions_sum_points ?? 0,
                    'joined'  => $user->created_at,
                ];
            });

        return response()->json(['clients' => $clients]);
    }

    /**
     * Ajouter ou retirer des points à un client manuellement
     */
    public function adjustPoints(Request $request, $userId)
    {
        $request->validate([
            'points' => 'required|integer|not_in:0', // positif ou négatif, pas zéro
            'raison' => 'required|string|max:255',
        ]);

        $user = User::where('role', 'client')->findOrFail($userId);

        // Vérifier qu'on ne retire pas plus que le solde disponible
        if ($request->points < 0) {
            $balance = $user->pointsTransactions()->sum('points');
            if ($balance + $request->points < 0) {
                return response()->json([
                    'message' => 'Impossible de retirer plus de points que le solde disponible.',
                    'balance' => $balance,
                ], 400);
            }
        }

        $transaction = PointsTransaction::create([
            'user_id' => $user->id,
            'points'  => $request->points,
            'raison'  => '[Admin] ' . $request->raison,
        ]);

        $newBalance = $user->pointsTransactions()->sum('points');

        return response()->json([
            'message'     => 'Points ajustés avec succès',
            'client'      => $user->nom,
            'adjustment'  => $request->points,
            'new_balance' => $newBalance,
        ]);
    }

    /**
     * Créer une nouvelle récompense
     */
    public function createReward(Request $request)
    {
        $request->validate([
            'nom'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'cout_points' => 'required|integer|min:1',
            'stock'       => 'required|integer|min:0',
        ]);

        $reward = Recompense::create([
            'nom'        => $request->nom,
            'description' => $request->description,
            'cout_points' => $request->cout_points,
            'stock'       => $request->stock,
            'is_active'   => true,
        ]);

        return response()->json([
            'message' => 'Récompense créée avec succès',
            'reward'  => $reward,
        ], 201);
    }

    /**
     * Modifier une récompense existante
     */
    public function updateReward(Request $request, $id)
    {
        $reward = Recompense::findOrFail($id);

        $request->validate([
            'nom'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'cout_points' => 'sometimes|integer|min:1',
            'stock'       => 'sometimes|integer|min:0',
            'is_active'   => 'sometimes|boolean',
        ]);

        $reward->update($request->only([
            'nom',
            'description',
            'cout_points',
            'stock',
            'is_active'
        ]));

        return response()->json([
            'message' => 'Récompense mise à jour',
            'reward'  => $reward,
        ]);
    }

    /**
     * Supprimer une récompense
     */
    public function deleteReward($id)
    {
        $reward = Recompense::findOrFail($id);
        $reward->delete();

        return response()->json([
            'message' => 'Récompense supprimée',
        ]);
    }

    /**
     * Modifier la règle de fidélité active
     */
    public function updateRule(Request $request)
    {
        $request->validate([
            'points_par_fcfa' => 'required|integer|min:1',
        ]);

        $rule = RegleFidelite::where('is_active', true)->firstOrFail();
        $rule->update(['points_par_fcfa' => $request->points_par_fcfa]);

        return response()->json([
            'message'         => 'Règle mise à jour',
            'points_par_fcfa' => $rule->points_par_fcfa,
        ]);
    }
}
