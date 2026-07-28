import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLogin) {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: email,
            password: password,
          }),
        });

        // ADDED: Safely check for server rejections (like 403 or 500) before parsing JSON
        if (!response.ok) {
          console.error(`Server Error: ${response.status}`);
          alert(`Login failed due to a server error (Status: ${response.status}). Check backend terminal.`);
          return; // Exits the function early to prevent the JSON crash
        }

        const data = await response.json();

        if (data.status) {
          localStorage.setItem("username", data.username);
          navigate("/dashboard");
        } else {
          alert(data.message);
        }

      } catch (error) {
        console.error("Fetch error:", error);
        alert("Network Error. Is the backend server running?");
      }

    } else {
      alert("Signup will be implemented next.");
    }
  };

  return (
    <div className="login-wrapper">
      {/* Left Side */}
      <div className="login-left">
        <h1 className="brand-title">AquaLedger 360</h1>
        <p className="brand-subtitle">
          Manage stock, customer credit and monthly
          <br />
          business from one place.
        </p>

        <div className="features-card">
          <h4>Built for aqua stores</h4>
          <ul>
            <li>✓ Live stock visibility</li>
            <li>✓ Customer credit tracking</li>
            <li>✓ Partial payment records</li>
            <li>✓ Monthly business reports</li>
          </ul>
        </div>
      </div>

      {/* Right Side */}
      <div className="login-right">
        <div className="login-box">
          <h2>{isLogin ? "Welcome back" : "Create an account"}</h2>
          <p className="signin-text">
            {isLogin ? "Sign in to continue" : "Sign up to get started"}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email or Username</label>
              <input
                type="text"
                placeholder="owner@aqualedger.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {isLogin && (
              <div className="forgot-password">
                <button
                  type="button"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#118a8b",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button type="submit" className="login-btn">
              {isLogin ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="demo-roles" style={{ marginTop: "15px" }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span
              style={{
                color: "#118a8b",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;