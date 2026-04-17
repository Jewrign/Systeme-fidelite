// @ts-nocheck
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { common } from "../styles/common";

export default function Rewards() {
  const navigate = useNavigate();

  const [rewards, setRewards] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [redeeming, setRedeeming] = useState(null); // id de la récompense en cours

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rewardsRes, balanceRes] = await Promise.all([
        api.get("/rewards"),
        api.get("/points/balance"),
      ]);
      setRewards(rewardsRes.data.rewards);
      setBalance(balanceRes.data.balance);
    } catch (err) {
      console.error("Erreur chargement", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (reward) => {
    setMessage("");
    setError("");
    setRedeeming(reward.id);

    try {
      const response = await api.post(`/rewards/${reward.id}/redeem`);
      setMessage(`✅ "${reward.nom}" échangée avec succès !`);
      setBalance(response.data.new_balance);

      // Rafraîchir la liste des récompenses (stock mis à jour)
      const rewardsRes = await api.get("/rewards");
      setRewards(rewardsRes.data.rewards);
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de l'échange.";
      setError(`❌ ${msg}`);
    } finally {
      setRedeeming(null);
    }
  };

  if (loading) return <p style={styles.loading}>Chargement...</p>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button
          onClick={() => navigate("/dashboard")}
          style={styles.btnSecondary}
        >
          ← Retour
        </button>
        <h1 style={styles.title}>🎁 Récompenses</h1>
        <div style={styles.balanceBadge}>💰 {balance} pts</div>
      </div>

      {/* Messages */}
      {message && <p style={styles.success}>{message}</p>}
      {error && <p style={styles.error}>{error}</p>}

      {/* Liste des récompenses */}
      {rewards.length === 0 ? (
        <div style={styles.empty}>
          <p>Aucune récompense disponible pour le moment.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {rewards.map((reward) => {
            const canRedeem = balance >= reward.cout_points;
            return (
              <div
                key={reward.id}
                style={{
                  ...styles.card,
                  opacity: canRedeem ? 1 : 0.6,
                }}
              >
                <div style={styles.cardTop}>
                  <span style={styles.cardIcon}>🎁</span>
                  <span style={styles.cardStock}>Stock : {reward.stock}</span>
                </div>

                <h3 style={styles.cardName}>{reward.nom}</h3>

                {reward.description && (
                  <p style={styles.cardDesc}>{reward.description}</p>
                )}

                <div style={styles.cardFooter}>
                  <span style={styles.cardCost}>{reward.cout_points} pts</span>
                  <button
                    onClick={() => handleRedeem(reward)}
                    disabled={!canRedeem || redeeming === reward.id}
                    style={{
                      ...styles.btnPrimary,
                      backgroundColor: canRedeem ? "#4f46e5" : "#9ca3af",
                      padding: "0.4rem 0.85rem",
                      fontSize: "0.85rem",
                      cursor: canRedeem ? "pointer" : "not-allowed",
                    }}
                  >
                    {redeeming === reward.id
                      ? "En cours..."
                      : canRedeem
                        ? "Échanger"
                        : "Points insuffisants"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  ...common,

  balanceBadge: {
    backgroundColor: "#4f46e5",
    color: "#fff",
    padding: "0.5rem 1rem",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "0.95rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "1.25rem",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardIcon: { fontSize: "1.8rem" },
  cardStock: {
    fontSize: "0.75rem",
    color: "#9ca3af",
    backgroundColor: "#f3f4f6",
    padding: "0.2rem 0.5rem",
    borderRadius: "20px",
  },
  cardName: {
    margin: 0,
    fontSize: "1rem",
    fontWeight: "700",
    color: "#111827",
  },
  cardDesc: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#6b7280",
    flexGrow: 1,
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "0.5rem",
  },
  cardCost: {
    fontWeight: "bold",
    color: "#4f46e5",
    fontSize: "1rem",
  },
};
