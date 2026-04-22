import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../../../services/api";
import Navbar from "../Navbar";

function PatientPayment() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [amount, setAmount] = useState(500); // Default consultation fee
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadConsultations();
  }, []);

  useEffect(() => {
    // If payment_id is passed from navigation state, auto-select it after consultations load
    if (location.state?.payment_id && consultations.length > 0) {
      const payment = consultations.find(c => c.payment_id === location.state.payment_id);
      if (payment) {
        setSelectedConsultation(payment);
        setAmount(payment.amount || 500);
      }
    }
  }, [consultations, location.state]);

  const loadConsultations = async () => {
    try {
      setLoading(true);
      // Get both token-based payments and consultation-based payments
      const [tokenPayments, consultationPayments] = await Promise.all([
        API.get("/patient/tokens-for-payment").catch(() => ({ data: [] })),
        API.get("/patient/consultations-for-payment").catch(() => ({ data: [] }))
      ]);
      
      // Combine both types of payments
      const allPayments = [
        ...tokenPayments.data.map(p => ({ ...p, type: "token" })),
        ...consultationPayments.data.map(p => ({ ...p, type: "consultation" }))
      ];
      
      setConsultations(allPayments);
      setLoading(false);
    } catch (err) {
      console.error("Error loading payments:", err);
      setMsg(err.response?.data?.detail || "Error loading payments");
      setLoading(false);
    }
  };

  const handleCreatePayment = async (item) => {
    try {
      // If it's a token-based payment, payment already exists, just select it
      if (item.type === "token" && item.payment_id) {
        setSelectedConsultation({
          ...item,
          payment_id: item.payment_id
        });
        setMsg("✅ Payment ready! Click 'Pay Now' to complete payment.");
        return;
      }
      
      // For consultation-based payments, create payment
      const res = await API.post("/patient/create-payment", {
        consultation_id: item._id,
        amount: amount,
        payment_method: paymentMethod
      });

      setMsg("✅ Payment created! Click 'Pay Now' to complete payment.");
      setSelectedConsultation({
        ...item,
        payment_id: res.data.payment_id
      });
    } catch (err) {
      setMsg(err.response?.data?.detail || "Error creating payment");
    }
  };

  const handleCompletePayment = async (paymentId) => {
    try {
      await API.post(`/patient/complete-payment?payment_id=${paymentId}&payment_method=${paymentMethod}`);
      setMsg("✅ Payment completed successfully! Redirecting...");
      setTimeout(() => {
  navigate("/dashboard", {
    state: {
      success: "Token booked successfully"
    }
  });
}, 2000);
    } catch (err) {
      setMsg(err.response?.data?.detail || "Error completing payment");
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
        <h2>Pay for Consultation</h2>

        {msg && (
          <div style={{
            padding: "10px",
            marginBottom: "20px",
            background: msg.includes("✅") ? "#d4edda" : "#f8d7da",
            color: msg.includes("✅") ? "#155724" : "#721c24",
            borderRadius: "4px"
          }}>
            {msg}
          </div>
        )}

        {loading ? (
          <p>Loading consultations...</p>
        ) : consultations.length === 0 ? (
          <div style={{
            padding: "40px",
            textAlign: "center",
            background: "#f8f9fa",
            borderRadius: "8px"
          }}>
            <h3>No pending payments</h3>
            <p>All your consultations have been paid for.</p>
            <button
              onClick={() => navigate("/payment-history")}
              style={{
                padding: "10px 20px",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                marginTop: "10px"
              }}
            >
              View Payment History
            </button>
          </div>
        ) : (
          <div>
            <h3>Pending Payments</h3>
            <div style={{ marginBottom: "30px" }}>
              <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>
                Consultation Fee (₹):
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                style={{
                  padding: "8px",
                  width: "200px",
                  marginBottom: "15px",
                  borderRadius: "4px",
                  border: "1px solid #ddd"
                }}
              />

              <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold" }}>
                Payment Method:
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{
                  padding: "8px",
                  width: "200px",
                  marginBottom: "15px",
                  borderRadius: "4px",
                  border: "1px solid #ddd"
                }}
              >
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="netbanking">Net Banking</option>
                <option value="cash">Cash</option>
              </select>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f0f0f0" }}>
                    <th style={{ padding: "10px", border: "1px solid #ddd" }}>Token #</th>
                    <th style={{ padding: "10px", border: "1px solid #ddd" }}>Department</th>
                    <th style={{ padding: "10px", border: "1px solid #ddd" }}>Date</th>
                    <th style={{ padding: "10px", border: "1px solid #ddd" }}>Diagnosis</th>
                    <th style={{ padding: "10px", border: "1px solid #ddd" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {consultations.map((cons) => (
                    <tr key={cons._id || cons.payment_id} style={{ background: "#fff" }}>
                      <td style={{ padding: "10px", border: "1px solid #ddd", textAlign: "center" }}>
                        <strong>{cons.token_number}</strong>
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {cons.department}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {cons.created_at ? new Date(cons.created_at).toLocaleDateString() : "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {cons.diagnosis || cons.condition || "-"}
                      </td>
                      <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                        {cons.payment_id && (selectedConsultation?.payment_id === cons.payment_id || selectedConsultation?._id === cons._id) ? (
                          <button
                            onClick={() => handleCompletePayment(cons.payment_id)}
                            style={{
                              padding: "8px 15px",
                              background: "#28a745",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              cursor: "pointer"
                            }}
                          >
                            Pay Now (₹{cons.amount || amount})
                          </button>
                        ) : (
                          <button
                            onClick={() => handleCreatePayment(cons)}
                            style={{
                              padding: "8px 15px",
                              background: "#007bff",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              cursor: "pointer"
                            }}
                          >
                            {cons.type === "token" ? "Pay Now" : "Create Payment"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientPayment;

