
import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import "./App.css";

const AUTH_API = "http://localhost:5000/api/auth";

function isValidEmail(email) {
  const value = email.trim().toLowerCase();

  const emailRegex =
    /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z][a-zA-Z0-9-]*(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(value)) return false;
  if (value.includes("..")) return false;

  const domain = value.split("@")[1];
  const labels = domain.split(".");

  return labels.every(
    (part) =>
      part.length > 0 &&
      part.length <= 63 &&
      !part.startsWith("-") &&
      !part.endsWith("-")
  );
}

function isStrongPassword(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // Check existing login session
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("campusTrackToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${AUTH_API}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Please login again."
          );
        }

        setUser(data.user || data);
      } catch (err) {
        localStorage.removeItem("campusTrackToken");
        setError(err.message || "Session expired.");
      } finally {
        setLoading(false);
      }
    }

    checkLogin();
  }, []);

  // Logout
  function handleLogout() {
    localStorage.removeItem("campusTrackToken");

    setUser(null);
    setMode("login");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess("");
  }

  // Login and Registration
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Registration validation
    if (mode === "register") {
      if (!/^[A-Za-z ]{1,16}$/.test(cleanName)) {
        setError(
          "Name must contain only letters and spaces, maximum 16 characters."
        );
        return;
      }

      if (!/^[0-9]{10}$/.test(phone)) {
        setError(
          "Phone number must contain exactly 10 digits."
        );
        return;
      }

      if (!isValidEmail(cleanEmail)) {
        setError("Please enter a valid email address.");
        return;
      }

      if (!isStrongPassword(password)) {
        setError(
          "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
        );
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    // Email validation for login too
    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const endpoint =
        mode === "register" ? "/register" : "/login";

      const body =
        mode === "register"
          ? {
              name: cleanName,
              phone,
              email: cleanEmail,
              password,
            }
          : {
              email: cleanEmail,
              password,
            };

      const response = await fetch(
        `${AUTH_API}${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed."
        );
      }

      // IMPORTANT: Registration returns to Login.
      // It does not save a token or open the dashboard.
      if (mode === "register") {
        localStorage.removeItem("campusTrackToken");

        setUser(null);
        setMode("login");

        setPassword("");
        setConfirmPassword("");
        setName("");
        setPhone("");

        setSuccess(
          "Account created successfully! Please login with your new account."
        );

        return;
      }

      // Only successful login opens the dashboard
      if (!data.token || !data.user) {
        throw new Error(
          "Login response is incomplete. Please check the backend."
        );
      }

      localStorage.setItem(
        "campusTrackToken",
        data.token
      );

      setUser(data.user);
      setPassword("");
      setConfirmPassword("");
      setError("");
      setSuccess("");
    } catch (err) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <div className="auth-loading">
        <h2>CampusTrack</h2>
        <p>Loading your workspace...</p>
      </div>
    );
  }

  // Dashboard only after login
  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand-icon">C</div>

        <h1>CampusTrack</h1>

        <p className="auth-subtitle">
          Organise your academic life.
        </p>

        {/* Login and Sign Up tabs */}
        <div className="auth-tabs">
          <button
            type="button"
            className={
              mode === "login"
                ? "auth-tab active"
                : "auth-tab"
            }
            onClick={() => {
              setMode("login");
              setError("");
              setSuccess("");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={
              mode === "register"
                ? "auth-tab active"
                : "auth-tab"
            }
            onClick={() => {
              setMode("register");
              setError("");
              setSuccess("");
            }}
          >
            Sign Up
          </button>
        </div>

        <h2>
          {mode === "register"
            ? "Create your account"
            : "Welcome back"}
        </h2>

        <p className="auth-description">
          {mode === "register"
            ? "Register to start managing your academic tasks."
            : "Login to continue to your dashboard."}
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          {mode === "register" && (
            <>
              <label>
                Full Name

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  maxLength={16}
                  onChange={(e) =>
                    setName(
                      e.target.value
                        .replace(/[^A-Za-z ]/g, "")
                        .slice(0, 16)
                    )
                  }
                  required
                />
              </label>

              <label>
                Phone Number

                <input
                  type="tel"
                  placeholder="10-digit phone number"
                  value={phone}
                  maxLength={10}
                  inputMode="numeric"
                  onChange={(e) =>
                    setPhone(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10)
                    )
                  }
                  required
                />
              </label>
            </>
          )}

          <label>
            Email Address

            <input
              type="email"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />
          </label>

          <label>
            Password

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={
                  mode === "register"
                    ? "Create a strong password"
                    : "Enter your password"
                }
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {mode === "register" && (
            <>
              <div className="password-hint">
                Password must contain:
                <ul>
                  <li>At least 8 characters</li>
                  <li>One uppercase letter (A-Z)</li>
                  <li>One lowercase letter (a-z)</li>
                  <li>One number (0-9)</li>
                  <li>One special character (!@#$ etc.)</li>
                </ul>
              </div>

              <label>
                Confirm Password

                <div className="password-wrapper">
                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    required
                  />

                  <button
                    type="button"
                    className="show-password"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                  >
                    {showConfirmPassword
                      ? "Hide"
                      : "Show"}
                  </button>
                </div>
              </label>
            </>
          )}

          <button
            className="primary-btn auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "register"
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setMode(
                mode === "register"
                  ? "login"
                  : "register"
              );

              setError("");
              setSuccess("");
            }}
          >
            {mode === "register"
              ? "Login"
              : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default App;
