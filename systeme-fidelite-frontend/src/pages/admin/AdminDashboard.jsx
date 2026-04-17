/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { common } from "../../styles/common";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [clients, setClients] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("stats");

  // Formulaire ajustement points
  const [pointsForm, setPointsForm] = useState({
    user_id: "",
    points: "",
    raison: "",
  });

  // Formulaire nouvelle récompense
  const [rewardForm, setRewardForm] = useState({
    nom: "",
    description: "",
    cout_points: "",
    stock: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, clientsRes, rewardsRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/clients"),
        api.get("/rewards"),
      ]);
      setStats(statsRes.data);
      setClients(clientsRes.data.clients);
      setRewards(rewardsRes.data.rewards);
    } catch (err) {
      console.error("Erreur chargement", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // @ts-ignore
  const showMessage = (msg, isError = false) => {
    if (isError) {
      setError(msg);
      setMessage("");
    } else {
      setMessage(msg);
      setError("");
    }
    setTimeout(() => {
      setMessage("");
      setError("");
    }, 4000);
  };

  // Ajuster les points d'un client
  // @ts-ignore
  const handleAdjustPoints = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/clients/${pointsForm.user_id}/points`, {
        points: parseInt(pointsForm.points),
        raison: pointsForm.raison,
      });
      showMessage("✅ Points ajustés avec succès !");
      setPointsForm({ user_id: "", points: "", raison: "" });
      fetchAll();
    } catch (err) {
      showMessage(
        // @ts-ignore
        err.response?.data?.message || "❌ Erreur ajustement points.",
        true,
      );
    }
  };

  // Créer une récompense
  // @ts-ignore
  const handleCreateReward = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/rewards", {
        ...rewardForm,
        cout_points: parseInt(rewardForm.cout_points),
        stock: parseInt(rewardForm.stock),
      });
      showMessage("✅ Récompense créée avec succès !");
      setRewardForm({ nom: "", description: "", cout_points: "", stock: "" });
      fetchAll();
    } catch (err) {
      showMessage("❌ Erreur création récompense.", true);
    }
  };

  // Supprimer une récompense
  // @ts-ignore
  const handleDeleteReward = async (id, name) => {
    if (!confirm(`Supprimer "${name}" ?`)) return;
    try {
      await api.delete(`/admin/rewards/${id}`);
      showMessage("✅ Récompense supprimée.");
      fetchAll();
    } catch (err) {
      showMessage("❌ Erreur suppression.", true);
    }
  };

  // @ts-ignore
  if (loading) return <p style={styles.loading}>Chargement...</p>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>🛠️ Panel Admin</h1>
        <button onClick={handleLogout} style={styles.btnDanger}>
          Déconnexion
        </button>
      </div>

      {/* Messages */}
      {message && (
        <p
          // @ts-ignore
          style={styles.success}
        >
          {message}
        </p>
      )}
      {error && (
        <p
          // @ts-ignore
          style={styles.error}
        >
          {error}
        </p>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {["stats", "clients", "rewards"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tab,
              backgroundColor: activeTab === tab ? "#4f46e5" : "#f3f4f6",
              color: activeTab === tab ? "#fff" : "#374151",
            }}
          >
            {tab === "stats" && "📊 Statistiques"}
            {tab === "clients" && "👥 Clients"}
            {tab === "rewards" && "🎁 Récompenses"}
          </button>
        ))}
      </div>

      {/* Tab : Statistiques */}
      {activeTab === "stats" && stats && (
        <div>
          <div style={styles.statsGrid}>
            <div
              // @ts-ignore
              style={styles.statCard}
            >
              <p style={styles.statLabel}>Total clients</p>
              <h2 style={styles.statValue}>
                {
                  // @ts-ignore
                  stats.total_clients
                }
              </h2>
            </div>
            <div
              // @ts-ignore
              style={styles.statCard}
            >
              <p style={styles.statLabel}>Points distribués</p>
              <h2 style={styles.statValue}>
                {
                  // @ts-ignore
                  stats.total_points_issued
                }
              </h2>
            </div>
            <div
              // @ts-ignore
              style={styles.statCard}
            >
              <p style={styles.statLabel}>Points dépensés</p>
              <h2 style={styles.statValue}>
                {
                  // @ts-ignore
                  stats.total_points_spent
                }
              </h2>
            </div>
            <div
              // @ts-ignore
              style={styles.statCard}
            >
              <p style={styles.statLabel}>Total échanges</p>
              <h2 style={styles.statValue}>
                {
                  // @ts-ignore
                  stats.total_redemptions
                }
              </h2>
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>🏆 Top récompenses échangées</h3>
            {
              // @ts-ignore
              stats.top_rewards.length === 0 ? (
                <p
                  // @ts-ignore
                  style={styles.empty}
                >
                  Aucun échange pour le moment.
                </p>
              ) : (
                // @ts-ignore
                stats.top_rewards.map((r) => (
                  <div key={r.id} style={styles.topRewardItem}>
                    <span>{r.nom}</span>
                    <span style={styles.badge}>
                      {r.redemptions_count} échange(s)
                    </span>
                  </div>
                ))
              )
            }
          </div>
        </div>
      )}

      {/* Tab : Clients */}
      {activeTab === "clients" && (
        <div>
          {/* Liste clients */}
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>👥 Liste des clients</h3>
            {clients.length === 0 ? (
              <p
                // @ts-ignore
                style={styles.empty}
              >
                Aucun client.
              </p>
            ) : (
              <table
                // @ts-ignore
                style={styles.table}
              >
                <thead>
                  <tr>
                    <th
                      // @ts-ignore
                      style={styles.th}
                    >
                      ID
                    </th>
                    <th
                      // @ts-ignore
                      style={styles.th}
                    >
                      Nom
                    </th>
                    <th
                      // @ts-ignore
                      style={styles.th}
                    >
                      Email
                    </th>
                    <th
                      // @ts-ignore
                      style={styles.th}
                    >
                      Solde
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => (
                    <tr
                      key={
                        // @ts-ignore
                        c.id
                      }
                    >
                      <td style={styles.td}>
                        {
                          // @ts-ignore
                          c.id
                        }
                      </td>
                      <td style={styles.td}>
                        {
                          // @ts-ignore
                          c.nom
                        }
                      </td>
                      <td style={styles.td}>
                        {
                          // @ts-ignore
                          c.email
                        }
                      </td>
                      <td style={styles.td}>
                        <span style={styles.badge}>
                          {
                            // @ts-ignore
                            c.balance
                          }{" "}
                          pts
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Ajuster les points */}
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>
              ✏️ Ajuster les points d'un client
            </h3>
            <form
              onSubmit={handleAdjustPoints}
              // @ts-ignore
              style={styles.form}
            >
              <select
                value={pointsForm.user_id}
                onChange={(e) =>
                  setPointsForm({ ...pointsForm, user_id: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              >
                <option value="">-- Choisir un client --</option>
                {clients.map((c) => (
                  <option
                    key={
                      // @ts-ignore
                      c.id
                    }
                    // @ts-ignore
                    value={c.id}
                  >
                    {
                      // @ts-ignore
                      c.nom
                    }{" "}
                    (
                    {
                      // @ts-ignore
                      c.balance
                    }{" "}
                    pts)
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Points (ex: 200 ou -100)"
                value={pointsForm.points}
                onChange={(e) =>
                  setPointsForm({ ...pointsForm, points: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              />
              <input
                type="text"
                placeholder="Raison (ex: Bonus anniversaire)"
                value={pointsForm.raison}
                onChange={(e) =>
                  setPointsForm({ ...pointsForm, raison: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              />
              <button type="submit" style={styles.btnPrimary}>
                Ajuster les points
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab : Récompenses */}
      {activeTab === "rewards" && (
        <div>
          {/* Liste récompenses */}
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>🎁 Récompenses existantes</h3>
            {rewards.length === 0 ? (
              <p
                // @ts-ignore
                style={styles.empty}
              >
                Aucune récompense.
              </p>
            ) : (
              rewards.map((r) => (
                <div
                  key={
                    // @ts-ignore
                    r.id
                  }
                  style={styles.rewardItem}
                >
                  <div>
                    <strong>
                      {
                        // @ts-ignore
                        r.nom
                      }
                    </strong>
                    <span style={{ color: "#6b7280", marginLeft: "0.5rem" }}>
                      —{" "}
                      {
                        // @ts-ignore
                        r.cout_points
                      }{" "}
                      pts | Stock :{" "}
                      {
                        // @ts-ignore
                        r.stock
                      }
                    </span>
                  </div>
                  <button
                    // @ts-ignore
                    onClick={() => handleDeleteReward(r.id, r.nom)}
                    // @ts-ignore
                    style={styles.btnDanger}
                  >
                    Supprimer
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Créer une récompense */}
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>➕ Créer une récompense</h3>
            <form
              onSubmit={handleCreateReward}
              // @ts-ignore
              style={styles.form}
            >
              <input
                type="text"
                placeholder="Nom de la récompense"
                value={rewardForm.nom}
                onChange={(e) =>
                  setRewardForm({ ...rewardForm, nom: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              />
              <input
                type="text"
                placeholder="Description (optionnel)"
                value={rewardForm.description}
                onChange={(e) =>
                  setRewardForm({ ...rewardForm, description: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
              />
              <input
                type="number"
                placeholder="Coût en points"
                value={rewardForm.cout_points}
                onChange={(e) =>
                  setRewardForm({ ...rewardForm, cout_points: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              />
              <input
                type="number"
                placeholder="Stock disponible"
                value={rewardForm.stock}
                onChange={(e) =>
                  setRewardForm({ ...rewardForm, stock: e.target.value })
                }
                // @ts-ignore
                style={styles.input}
                required
              />
              <button type="submit" style={styles.btnPrimary}>
                Créer la récompense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  ...common,

  // Styles spécifiques à l'admin uniquement
  tabs: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1.5rem",
  },
  tab: {
    padding: "0.6rem 1.2rem",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "0.95rem",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  statCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "1.25rem",
    boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
    textAlign: "center",
    border: "1px solid #e5e7eb",
  },
  statLabel: {
    margin: 0,
    color: "#6b7280",
    fontSize: "0.85rem",
  },
  statValue: {
    margin: "0.5rem 0 0 0",
    fontSize: "2rem",
    fontWeight: "bold",
    color: "#4f46e5",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "center",
    padding: "0.6rem",
    backgroundColor: "#f9fafb",
    color: "#6b7280",
    fontSize: "0.85rem",
    fontWeight: "600",
  },
  td: {
    padding: "0.6rem",
    borderBottom: "1px solid #f3f4f6",
    fontSize: "0.95rem",
  },
  topRewardItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "0.6rem 0",
    borderBottom: "1px solid #f3f4f6",
  },
  rewardItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.75rem 0",
    borderBottom: "1px solid #f3f4f6",
  },
};
