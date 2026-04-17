<?php

namespace App\Http\Controllers;

use App\Models\PointsTransaction;
use App\Models\RegleFidelite;
use Illuminate\Http\Request;

class PointsController extends Controller
{
    /**
     * Consulter le solde de points de l'utilisateur connecté
     */
    public function balance(Request $request)
    {
        $user = $request->user();

        // On additionne tous les points (gains positifs, dépenses négatives)
        $balance = $user->pointsTransactions()->sum('points');

        return response()->json([
            'user'    => $user->name,
            'balance' => $balance,
        ]);
    }

    /**
     * Historique de toutes les transactions de l'utilisateur
     */
    public function historique(Request $request)
    {
        $transactions = $request->user()
            ->pointsTransactions()
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'transactions' => $transactions,
        ]);
    }

    /**
     * Ajouter des points après un achat
     */
    public function earn(Request $request)
    {
        // 1. Validation
        $request->validate([
            'montant' => 'required|numeric|min:1', // montant de l'achat en €
        ]);

        // 2. Récupérer la règle de fidélité active
        $regle = RegleFidelite::where('est_active', true)->first();

        if (! $regle) {
            return response()->json([
                'message' => 'Aucune règle de fidélité active trouvée.',
            ], 404);
        }

        // 3. Calculer les points gagnés
        $pointsGagnes = (int) ($request->montant * $regle->points_par_fcfa);

        // 4. Enregistrer la transaction
        $transaction = PointsTransaction::create([
            'user_id' => $request->user()->id,
            'points'  => $pointsGagnes,
            'raison'  => 'Achat de ' . $request->montant . 'fcfa',
        ]);

        // 5. Nouveau solde
        $newBalance = $request->user()->pointsTransactions()->sum('points');

        return response()->json([
            'message'      => 'Points ajoutés avec succès',
            'points_gagnes' => $pointsGagnes,
            'new_balance'  => $newBalance,
            'transaction'  => $transaction,
        ], 201);
    }
}
