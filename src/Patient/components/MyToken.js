import React, { useEffect, useRef, useState } from "react";
import API from "../../services/api";

function MyToken() {
  const [currentToken, setCurrentToken] = useState(null);
  const [msg, setMsg] = useState("");

  const alertSound = useRef(
    new Audio(process.env.PUBLIC_URL ? `${process.env.PUBLIC_URL}/alert.mp3` : "/alert.mp3")
  );

  const prevStatus = useRef(null);

  function loadToken() {
    API.get("/my-token")
      .then(function (res) {
        if (res.data.message) {
          setMsg(res.data.message);
          setCurrentToken(null);
          return;
        }

        setMsg("");

        // backend always array (multiple tokens possible)
        const token = Array.isArray(res.data) ? res.data[0] : res.data;
        setCurrentToken(token);

        // 🔊 play sound only when status changes to called/CALLED
        const isCalled = token.status?.toLowerCase() === "called";
        const wasCalled = prevStatus.current?.toLowerCase() === "called";
        
        if (isCalled && !wasCalled) {
          alertSound.current.play().catch(err => {
            console.log("Audio playback failed:", err);
          });
        }

        prevStatus.current = token.status;
      })
      .catch(function (err) {
        console.error("Error fetching token:", err);
        if (err.response?.status === 401 || err.response?.status === 403) {
          setMsg("Please login again");
          localStorage.removeItem("token");
        } else {
        setMsg("Error fetching token");
        }
      });
  }

  useEffect(function () {
    loadToken();
    var interval = setInterval(loadToken, 5000);
    return function () {
      clearInterval(interval);
    };
  }, []);

  return React.createElement(
    "div",
    { className: "card" },

    React.createElement("h3", null, "My Token Status"),

    msg && React.createElement("p", null, msg),

    currentToken &&
      React.createElement(
        React.Fragment,
        null,
        React.createElement("h4", null, "Current Token"),
        React.createElement(
          "p",
          null,
          React.createElement("b", null, "Department: "),
          currentToken.department
        ),
        React.createElement(
          "p",
          null,
          React.createElement("b", null, "Token No: "),
          currentToken.token_number
        ),
        React.createElement(
          "p",
          null,
          React.createElement("b", null, "Priority: "),
          currentToken.priority
        ),
        React.createElement(
          "p",
          null,
          React.createElement("b", null, "Status: "),
          currentToken.status
        )
      )
  );
}

export default MyToken;
