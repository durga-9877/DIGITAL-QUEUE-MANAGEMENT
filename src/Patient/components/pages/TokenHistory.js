import { useEffect, useState } from "react";
import API from "../../../services/api";
import Navbar from "../Navbar";

function TokenHistory() {
  const [tokens, setTokens] = useState([]);

  useEffect(() => {
    API.get("/my-token", {
      headers: {
        token: localStorage.getItem("token")
      }
    }).then(res => {
      if (!res.data.message) {
        setTokens(res.data);
      }
    });
  }, []);

  return (
    <>
      <Navbar />
      <h2>Token History</h2>

      {tokens.map((token, index) => (
        <div key={index} className="card">
          <p><b>Department:</b> {token.department}</p>
          <p><b>Token No:</b> {token.token_number}</p>
          <p><b>Priority:</b> {token.priority}</p>
          <p><b>Status:</b> {token.status}</p>
          <hr />
        </div>
      ))}
    </>
  );
}

export default TokenHistory;
