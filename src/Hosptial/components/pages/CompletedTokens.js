import { useEffect, useState } from "react";
import API from "../../../services/api";
import HospitalNavbar from "../HospitalNavbar";

function CompletedTokens() {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTokens();
    const interval = setInterval(loadTokens, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadTokens = async () => {
    try {
      const res = await API.get("/hospital/completed-today");
      setTokens(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading completed tokens:", err);
      setLoading(false);
    }
  };

  return (
    <div>
      <HospitalNavbar />
      <div style={{ padding: "20px" }}>
        <h2>Completed Tokens Today</h2>
        <p style={{ color: "#666" }}>Total: {tokens.length} tokens completed today</p>
        
        {loading && <p>Loading...</p>}
        
        {!loading && tokens.length === 0 && (
          <p>No tokens completed today</p>
        )}

        {!loading && tokens.length > 0 && (
          <div style={{ overflowX: "auto", marginTop: "20px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f0f0f0" }}>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Token #</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Department</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Priority</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Condition</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Completed At</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((token, index) => (
                  <tr key={index} style={{ background: index % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                    <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                      <strong>{token.token_number}</strong>
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>{token.department}</td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                      <span style={{
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        background: token.priority === "emergency" ? "#f8d7da" : 
                                    token.priority === "senior" ? "#fff3cd" : "#d1ecf1",
                        color: token.priority === "emergency" ? "#721c24" : 
                              token.priority === "senior" ? "#856404" : "#0c5460"
                      }}>
                        {token.priority?.toUpperCase() || "NORMAL"}
                      </span>
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>{token.condition || "-"}</td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                      {token.completed_at ? new Date(token.completed_at).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CompletedTokens;

