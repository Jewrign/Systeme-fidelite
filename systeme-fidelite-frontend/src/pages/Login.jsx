/* eslint-disable no-unused-vars */
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { common } from "../styles/common";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // @ts-ignore
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // @ts-ignore
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(form.email, form.password);

      // Redirection selon le rôle
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2
          // @ts-ignore
          style={{
            ...styles.title,
            color: "#374151",
          }}
        >
          🎁 Connexion
        </h2>
        <p
          // @ts-ignore
          style={styles.subtitle}
        >
          Système de fidélité
        </p>

        {error && (
          <p
            // @ts-ignore
            style={styles.error}
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              // @ts-ignore
              style={styles.input}
              placeholder="jean@example.com"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              // @ts-ignore
              style={styles.input}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" style={styles.btnPrimary} disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p
          // @ts-ignore
          style={styles.link}
        >
          Pas encore de compte ? <Link to="/register">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  ...common,

  // Styles spécifiques au formulaire auth
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3f4f6",
  },
  card: {
    backgroundColor: "#fff",
    padding: "2rem",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: "400px",
  },
  subtitle: {
    textAlign: "center",
    color: "#6b7280",
    marginBottom: "1.5rem",
  },
  link: {
    textAlign: "center",
    marginTop: "1rem",
    color: "#6b7280",
  },
};
