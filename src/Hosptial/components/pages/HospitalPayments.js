import { useEffect, useState, useCallback } from "react";
import API from "../../../services/api";
import HospitalNavbar from "../HospitalNavbar";

function HospitalPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (departmentFilter) params.append("department", departmentFilter);
      if (statusFilter) params.append("status", statusFilter);
      
      const res = await API.get(`/hospital/payments?${params.toString()}`);
      setPayments(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading payments:", err);
      setLoading(false);
    }
  }, [departmentFilter, statusFilter]);

  useEffect(() => {
    loadPayments();
    const interval = setInterval(loadPayments, 5000); // Auto-refresh every 5 seconds
    return () => clearInterval(interval);
  }, [loadPayments]);

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return { background: "#d4edda", color: "#155724" };
      case "pending":
        return { background: "#fff3cd", color: "#856404" };
      case "failed":
        return { background: "#f8d7da", color: "#721c24" };
      default:
        return { background: "#e2e3e5", color: "#383d41" };
    }
  };

  const totalAmount = payments
    .filter(p => p.status === "paid")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const pendingAmount = payments
    .filter(p => p.status === "pending")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <div>
      <HospitalNavbar />
      <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
        <h2>Payment Management</h2>

        {/* Statistics */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px",
          marginBottom: "30px"
        }}>
          <div style={{
            padding: "20px",
            background: "#e7f3ff",
            borderRadius: "8px",
            border: "1px solid #b3d9ff"
          }}>
            <h3 style={{ margin: "0 0 10px 0", color: "#004085" }}>Total Payments</h3>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#004085" }}>
              {payments.length}
            </p>
          </div>
          <div style={{
            padding: "20px",
            background: "#d4edda",
            borderRadius: "8px",
            border: "1px solid #c3e6cb"
          }}>
            <h3 style={{ margin: "0 0 10px 0", color: "#155724" }}>Total Collected</h3>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#155724" }}>
              ₹{totalAmount.toFixed(2)}
            </p>
          </div>
          <div style={{
            padding: "20px",
            background: "#fff3cd",
            borderRadius: "8px",
            border: "1px solid #ffeaa7"
          }}>
            <h3 style={{ margin: "0 0 10px 0", color: "#856404" }}>Pending</h3>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "bold", color: "#856404" }}>
              ₹{pendingAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div style={{
          display: "flex",
          gap: "15px",
          marginBottom: "20px",
          flexWrap: "wrap"
        }}>
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Filter by Department:
            </label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              style={{
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ddd",
                minWidth: "200px"
              }}
            >
              <option value="">All Departments</option>
              <option value="cardiology">Cardiology</option>
              <option value="orthopedics">Orthopedics</option>
              <option value="pediatrics">Pediatrics</option>
              <option value="general">General</option>
              <option value="neurology">Neurology</option>
            </select>
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Filter by Status:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ddd",
                minWidth: "200px"
              }}
            >
              <option value="">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Payments Table */}
        {loading ? (
          <p>Loading payments...</p>
        ) : payments.length === 0 ? (
          <div style={{
            padding: "40px",
            textAlign: "center",
            background: "#f8f9fa",
            borderRadius: "8px"
          }}>
            <h3>No payments found</h3>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f0f0f0" }}>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Payment ID</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Token #</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Department</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Patient Name</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Patient Email</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Doctor</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Amount</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Method</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Created</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Paid At</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const statusStyle = getStatusColor(payment.status);
                  return (
                    <tr key={payment._id} style={{ background: "#fff" }}>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment._id.substring(0, 8)}...
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                        <strong>{payment.token_number}</strong>
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.department}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd", fontWeight: "bold" }}>
                        {payment.patient_name || "N/A"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.patient_email}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.doctor_email || "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd", fontWeight: "bold" }}>
                        ₹{payment.amount}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.payment_method?.toUpperCase() || "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        <span style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          ...statusStyle
                        }}>
                          {payment.status?.toUpperCase() || "PENDING"}
                        </span>
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.created_at ? new Date(payment.created_at).toLocaleString() : "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.paid_at ? new Date(payment.paid_at).toLocaleString() : "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.status === "pending" ? (
                          <button
                            onClick={async () => {
                              if (window.confirm(`Confirm payment of ₹${payment.amount} for Token #${payment.token_number}?`)) {
                                try {
                                  await API.post(`/hospital/confirm-payment?payment_id=${payment._id}`);
                                  alert("✅ Payment confirmed successfully!");
                                  loadPayments();
                                } catch (err) {
                                  alert(err.response?.data?.detail || "Error confirming payment");
                                }
                              }
                            }}
                            style={{
                              padding: "6px 12px",
                              background: "#28a745",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "12px"
                            }}
                          >
                            Confirm Payment
                          </button>
                        ) : (
                          <span style={{ color: "#28a745", fontWeight: "bold" }}>✓ Confirmed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default HospitalPayments;

