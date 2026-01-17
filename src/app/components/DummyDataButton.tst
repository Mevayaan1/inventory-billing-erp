import { db } from "../services/databaseService";

export default function DummyDataButton() {
  const handleSeed = () => {
    const confirmSeed = window.confirm(
      "This will add demo data for presentation. Continue?"
    );
    if (confirmSeed) {
      db.seedDummyDataManual();
    }
  };

  return (
    <button
      onClick={handleSeed}
      style={{
        padding: "10px 16px",
        backgroundColor: "#2563eb",
        color: "white",
        borderRadius: "6px",
        border: "none",
        cursor: "pointer",
      }}
    >
      Add Dummy Data
    </button>
  );
}

