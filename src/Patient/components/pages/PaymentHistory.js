import { useEffect, useState } from "react";
import API from "../../../services/api";
import Navbar from "../Navbar";

function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const res = await API.get("/patient/payments");
      setPayments(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading payments:", err);
      setLoading(false);
    }
  };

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

  return (
    <div>
      <Navbar />
      <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        <h2>Payment History</h2>

        {loading ? (
          <p>Loading payments...</p>
        ) : payments.length === 0 ? (
          <div style={{
            padding: "40px",
            textAlign: "center",
            background: "#f8f9fa",
            borderRadius: "8px"
          }}>
            <h3>No payment history</h3>
            <p>You haven't made any payments yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto", marginTop: "20px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f0f0f0" }}>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Payment ID</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Amount</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Method</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Created</th>
                  <th style={{ padding: "10px", border: "1px solid #ddd" }}>Paid At</th>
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
                      <td style={{ padding: "10px", border: "1px solid #ddd", fontWeight: "bold" }}>
                        ₹{payment.amount}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.payment_method.toUpperCase()}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        <span style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold",
                          ...statusStyle
                        }}>
                          {payment.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.created_at ? new Date(payment.created_at).toLocaleString() : "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {payment.paid_at ? new Date(payment.paid_at).toLocaleString() : "-"}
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

export default PaymentHistory;

