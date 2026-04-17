export const common = {
  // Layout
  container: {
    maxWidth: "100%",
    margin: "0",
    padding: "1.5rem 3rem",
    fontFamily: "sans-serif",
  },

  // Header
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: "bold",
    margin: 0,
  },

  // Carte / Section
  card: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "1.5rem",
    boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
    border: "1px solid #e5e7eb",
    marginBottom: "1.5rem",
  },
  sectionTitle: {
    margin: "0 0 1rem 0",
    fontSize: "1.1rem",
    fontWeight: "700",
    color: "#374151",
  },

  // Inputs
  input: {
    width: "100%",
    padding: "0.65rem",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  label: {
    display: "block",
    marginBottom: "0.4rem",
    fontWeight: "600",
    color: "#374151",
  },
  field: {
    marginBottom: "1rem",
  },

  // Boutons
  btnPrimary: {
    padding: "0.75rem 1rem",
    backgroundColor: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    fontWeight: "600",
    cursor: "pointer",
  },
  btnSecondary: {
    padding: "0.5rem 1rem",
    backgroundColor: "#f3f4f6",
    color: "#374151",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  btnDanger: {
    padding: "0.4rem 0.85rem",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "0.85rem",
  },

  // Messages
  success: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "0.75rem",
    borderRadius: "8px",
    marginBottom: "1rem",
    textAlign: "center",
    fontWeight: "600",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "8px",
    marginBottom: "1rem",
    textAlign: "center",
    fontWeight: "600",
  },

  // Divers
  badge: {
    backgroundColor: "#ede9fe",
    color: "#4f46e5",
    padding: "0.2rem 0.6rem",
    borderRadius: "20px",
    fontWeight: "600",
    fontSize: "0.85rem",
  },
  empty: {
    color: "#9ca3af",
    textAlign: "center",
    padding: "1rem 0",
  },
  loading: {
    textAlign: "center",
    marginTop: "3rem",
    fontSize: "1.2rem",
    color: "#6b7280",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
};
