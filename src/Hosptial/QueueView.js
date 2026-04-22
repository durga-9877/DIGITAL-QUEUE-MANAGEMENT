import { useEffect, useState } from "react";
import API from "../../services/api";
import CallToken from "./CallToken";

function QueueView() {
  const [department, setDepartment] = useState("");
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, [department]);

  const loadQueue = async () => {
    try {
      setLoading(true);
      const res = await API.get("/hospital/queue");
      let filteredQueue = res.data;
      
      // Filter by department if selected
      if (department) {
        filteredQueue = res.data.filter(q => q.department === department);
      }
      
      // Sort by priority_order then token_number
      filteredQueue.sort((a, b) => {
        if (a.priority_order !== b.priority_order) {
          return a.priority_order - b.priority_order;
        }
        return a.token_number - b.token_number;
      });
      
      setQueue(filteredQueue);
      setLoading(false);
    } catch (err) {
      console.error("Error loading queue:", err);
      setLoading(false);
    }
  };

  const handleTokenCalled = () => {
    loadQueue(); // Refresh queue after calling a token
  };

  return (
    <div>
      <h3>Queue Management</h3>
      
      <div style={{ marginBottom: "20px" }}>
        <label>Select Department: </label>
        <select 
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          style={{ padding: "8px", marginLeft: "10px", minWidth: "150px" }}
        >
          <option value="">All Departments</option>
          <option value="General">General</option>
          <option value="ENT">ENT</option>
          <option value="Dental">Dental</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="Pediatrics">Pediatrics</option>
        </select>
      </div>

      {department && (
        <CallToken department={department} onTokenCalled={handleTokenCalled} />
      )}

      <hr />

      <h4>Current Queue {department && `- ${department}`}</h4>
      {loading && <p>Loading...</p>}
      
      {!loading && queue.length === 0 && (
        <p>No tokens in queue</p>
      )}

      {!loading && queue.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Token #</th>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Department</th>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Priority</th>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Condition</th>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Status</th>
                <th style={{ padding: "10px", border: "1px solid #ddd", textAlign: "left" }}>Time</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((token, index) => (
                <tr key={index} style={{ background: index % 2 === 0 ? "#fff" : "#f9f9f9" }}>
                  <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                    <strong style={{ fontSize: "18px" }}>{token.token_number}</strong>
                  </td>
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>{token.department}</td>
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
                  <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                    <span style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      background: token.status === "called" ? "#fff3cd" : "#d4edda",
                      color: token.status === "called" ? "#856404" : "#155724"
                    }}>
                      {token.status?.toUpperCase() || "WAITING"}
                    </span>
                  </td>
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

export default QueueView;
