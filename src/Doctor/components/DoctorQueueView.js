import { useEffect, useState, useCallback } from "react";
import API from "../../services/api";
import DoctorCallToken from "./DoctorCallToken";

function DoctorQueueView({ department }) {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadQueue = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get(`/doctor/queue?department=${department}`);
      
      // Sort by priority_order then token_number
      const sorted = res.data.sort((a, b) => {
        if (a.priority_order !== b.priority_order) {
          return a.priority_order - b.priority_order;
        }
        return a.token_number - b.token_number;
      });
      
      setQueue(sorted);
      setLoading(false);
    } catch (err) {
      console.error("Error loading queue:", err);
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    if (department) {
      loadQueue();
      const interval = setInterval(loadQueue, 3000);
      return () => clearInterval(interval);
    }
  }, [department, loadQueue]);

  const handleTokenCalled = () => {
    loadQueue();
  };

  return (
    <div>
      <h3>My Queue - {department}</h3>
      
      {department && (
        <DoctorCallToken department={department} onTokenCalled={handleTokenCalled} />
      )}

      <hr />

      <h4>Waiting Patients</h4>
      {loading && <p>Loading...</p>}
      
      {!loading && queue.length === 0 && (
        <p>No patients waiting</p>
      )}

      {!loading && queue.length > 0 && (
        <div style={{ overflowX: "auto", marginTop: "20px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Token #</th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Priority</th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Condition</th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Symptoms</th>
                <th style={{ padding: "10px", border: "1px solid #ddd" }}>Time</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((token, index) => (
                <tr key={index} style={{ background: index % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                  <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                    <strong style={{ fontSize: "18px" }}>{token.token_number}</strong>
                    <br />
                    <button
                      style={{
                        marginTop: "5px",
                        padding: "4px 8px",
                        fontSize: "12px",
                        borderRadius: "4px",
                        border: "1px solid #0066cc",
                        background: "#e7f1ff",
                        color: "#0066cc",
                        cursor: "pointer"
                      }}
                      onClick={() =>
                        window.location.href = `/doctor/consultation/${token.token_number}?department=${encodeURIComponent(
                          department
                        )}&email=${encodeURIComponent(token.email)}`
                      }
                    >
                      Write Report
                    </button>
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    <span style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "bold",
                      background: token.priority === "emergency" ? "#f8d7da" : 
                                  token.priority === "senior" ? "#fff3cd" : "#d1ecf1",
                      color: token.priority === "emergency" ? "#721c24" : 
                            token.priority === "senior" ? "#856404" : "#0c5460"
                    }}>
                      {token.priority?.toUpperCase() || "NORMAL"}
                    </span>
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>{token.condition || "-"}</td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>{token.symptoms || "-"}</td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    {token.created_at ? new Date(token.created_at).toLocaleTimeString() : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DoctorQueueView;

