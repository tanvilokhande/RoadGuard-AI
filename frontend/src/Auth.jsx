
import { useState } from "react";
import "./Auth.css";

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [responderType, setResponderType] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...(isRegister && {
              name,
              role,
              ...(role === "responder" && { responderType }),
            }),
            email,
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
      }

      if (isRegister) {
        setMessage(result.message);
        setName("");
        setEmail("");
        setPassword("");
        setRole("user");
        setResponderType("");

        if (role === "user") {
          setIsRegister(false);
        }
      } else {sessionStorage.setItem
        ("roadguardToken", result.token);

        sessionStorage.setItem(
          "roadguardUser",
          JSON.stringify(result.user)
        );

        onLogin(result.user, result.token);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🛡️</div>

        <h1>
          RoadGuard <span>AI</span>
        </h1>

        <p className="auth-subtitle">
          INTELLIGENT ROAD SAFETY
        </p>

        <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>

        <p className="auth-description">
          {isRegister
            ? "Register to join the RoadGuard safety network."
            : "Log in to your RoadGuard AI account."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="auth-field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label>Account Type</label>
                <select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    setResponderType("");
                  }}
                  required
                >
                  <option value="user">Normal User</option>
                  <option value="responder">Responder</option>
                </select>
              </div>

              {role === "responder" && (
                <div className="auth-field">
                  <label>Responder Team</label>
                  <select
                    value={responderType}
                    onChange={(e) =>
                      setResponderType(e.target.value)
                    }
                    required
                  >
                    <option value="">Select your team</option>
                    <option value="Traffic Police">
                      Traffic Police
                    </option>
                    <option value="Ambulance Team">
                      Ambulance Team
                    </option>
                    <option value="Road Maintenance">
                      Road Maintenance
                    </option>
                    <option value="Emergency Team">
                      Emergency Team
                    </option>
                  </select>
                </div>
              )}
            </>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          {message && (
            <p className="auth-message">{message}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
              ? "Create Account"
              : "Log In"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setMessage("");
              setRole("user");
              setResponderType("");
            }}
          >
            {isRegister ? "Log In" : "Register"}
          </button>
        </p>

        <p className="auth-footer">
          © 2026 RoadGuard AI. Intelligent Road Safety.
        </p>
      </div>
    </div>
  );
}

export default Auth;
