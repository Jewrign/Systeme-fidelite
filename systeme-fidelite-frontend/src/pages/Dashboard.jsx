import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { common } from "../styles/common";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [balanceRes, historyRes] = await Promise.all([
        api.get("/points/balance"),
        api.get("/points/historique"),
      ]);
      setBalance(balanceRes.data.balance);
      setTransactions(historyRes.data.transactions);
    } catch (err) {
      console.error("Erreur chargement données", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // @ts-ignore
  if (loading) return <p style={styles.loading}>Chargement...</p>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>🎁 Système de Fidélité</h1>
        <div style={styles.headerRight}>
          <span style={styles.userName}>👤 {user.name}</span>
          <button
            onClick={() => navigate("/rewards")}
            style={styles.btnSecondary}
          >
            Récompenses
          </button>
          <button onClick={handleLogout} style={styles.btnDanger}>
            Déconnexion
          </button>
        </div>
      </div>

      {/* Carte solde */}
      <div
        // @ts-ignore
        style={styles.balanceCard}
      >
        <p style={styles.balanceLabel}>Votre solde de points</p>
        <h2 style={styles.balanceValue}>{balance} pts</h2>
        <p style={styles.balanceHint}>
          Échangez vos points contre des récompenses 🎉
        </p>
      </div>

      {/* Historique */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>📋 Historique des transactions</h3>

        {transactions.length === 0 ? (
          <p
            // @ts-ignore
            style={styles.empty}
          >
            Aucune transaction pour le moment.
          </p>
        ) : (
          <div
            // @ts-ignore
            style={styles.list}
          >
            {transactions.map((t) => (
              <div
                key={
                  // @ts-ignore
                  t.id
                }
                style={styles.transactionItem}
              >
                <div>
                  <p style={styles.transactionReason}>
                    {
                      // @ts-ignore
                      t.raison
                    }
                  </p>
                  <p style={styles.transactionDate}>
                    {new Date(
                      // @ts-ignore
                      t.created_at,
                    ).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span
                  style={{
                    ...styles.transactionPoints,
                    // @ts-ignore
                    color: t.points > 0 ? "#16a34a" : "#dc2626",
                  }}
                >
                  {
                    // @ts-ignore
                    t.points > 0 ? "+" : ""
                  }
                  {
                    // @ts-ignore
                    t.points
                  }{" "}
                  pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  ...common, // ← importe tous les styles communs

  // Styles spécifiques au Dashboard uniquement
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  userName: {
    color: "#6b7280",
    fontSize: "0.95rem",
  },
  balanceCard: {
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    color: "#fff",
    borderRadius: "16px",
    padding: "2rem",
    textAlign: "center",
    marginBottom: "2rem",
    boxShadow: "0 4px 20px rgba(79,70,229,0.3)",
  },
  balanceLabel: {
    margin: 0,
    fontSize: "1rem",
    opacity: 0.85,
  },
  balanceValue: {
    fontSize: "3rem",
    fontWeight: "bold",
    margin: "0.5rem 0",
  },
  balanceHint: {
    margin: 0,
    fontSize: "0.9rem",
    opacity: 0.75,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  transactionItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.75rem 1rem",
    backgroundColor: "#f9fafb",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },
  transactionReason: {
    margin: 0,
    fontWeight: "600",
    color: "#111827",
  },
  transactionDate: {
    margin: "0.2rem 0 0 0",
    fontSize: "0.8rem",
    color: "#9ca3af",
  },
  transactionPoints: {
    fontWeight: "bold",
    fontSize: "1.1rem",
  },
};
