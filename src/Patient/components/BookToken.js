import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

function BookToken() {
  const [department, setDepartment] = useState("");
  const [condition, setCondition] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState("");
  const navigate = useNavigate();

  const bookToken = async () => {
    // Validation
    if (!department) {
      setResult("❌ Please select a department");
      return;
    }
    if (!condition) {
      setResult("❌ Please select a condition");
      return;
    }

    try {
      const res = await API.post("/book-token", {
          department,
          condition,
        symptoms: symptoms || null
      });

      setResult(
        `✅ Token Booked Successfully!\nDepartment: ${res.data.department || department}\nToken No: ${res.data.token_number}\nPriority: ${res.data.priority_assigned || res.data.priority || "normal"}\n\nRedirecting to payment page...`
      );
      
      // Clear form after successful booking
      setDepartment("");
      setCondition("");
      setSymptoms("");
      
      // Redirect to payment page with payment_id in state
      setTimeout(() => {
        navigate("/payment", { state: { payment_id: res.data.payment_id } });
      }, 2000);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Error booking token";
      setResult(`❌ ${errorMsg}`);
      console.error("Booking error:", err.response?.data || err);
    }
  };

  return (
    <div className="card">
      <h3>Book Token</h3>

      <label>Department</label><br />
      <select 
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
      >
        <option value="">Select Department</option>
        <option value="General">General</option>
        <option value="ENT">ENT</option>
        <option value="Dental">Dental</option>
        <option value="Orthopedics">Orthopedics</option>
        <option value="Pediatrics">Pediatrics</option>
      </select>

      <br /><br />

      <label>Condition</label><br />
      <select 
        value={condition}
        onChange={(e) => setCondition(e.target.value)}
      >
        <option value="">Select Condition</option>
        <option value="Chest Pain">Chest Pain</option>
        <option value="High Fever">High Fever</option>
        <option value="Fracture">Fracture</option>
        <option value="Pregnancy">Pregnancy</option>
        <option value="Cold">Cold</option>
        <option value="Routine Checkup">Routine Checkup</option>
      </select>

      <br /><br />

      <label>Symptoms</label><br />
      <textarea
        rows="4"
        cols="40"
        placeholder="Describe your symptoms"
        value={symptoms}
        onChange={(e) => setSymptoms(e.target.value)}
      ></textarea>

      <br /><br />

      <button onClick={bookToken}>Book Token</button>

      <p style={{ whiteSpace: "pre-line" }}>{result}</p>
    </div>
  );
}

export default BookToken;
