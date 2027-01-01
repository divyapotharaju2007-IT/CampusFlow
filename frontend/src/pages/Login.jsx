
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail, Lock, Eye, EyeOff, ArrowRight,
  GraduationCap, ShieldCheck, Sparkles, CalendarDays
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "student"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: form.email.trim().toLowerCase(),
            password: form.password
          })
        }
      );

      const data = await response.json();

      console.log("Backend response:", {
        ...data,
        token: data.token ? "hidden" : undefined
      });

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.student || !data.token) {
        throw new Error("Invalid response from server. Check backend response.");
      }

      const actualRole = data.student.role?.toLowerCase();
      const normalizedRole =
        actualRole === "admin" || actualRole === "administrator"
          ? "admin"
          : actualRole;

      if (normalizedRole !== form.role) {
        throw new Error("Please select the correct account type.");
      }

      login(data.student, data.token);

      navigate(
        normalizedRole === "admin"
          ? "/admin"
          : "/",
        { replace: true }
      );

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please start your backend."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <section className="login-left">

        <Link to="/login" className="login-brand">
          <div className="login-brand-icon">
            <GraduationCap size={26} />
          </div>
          <span>Campus<span>Flow</span></span>
        </Link>

        <div className="login-hero">

          <div className="login-tag">
            <Sparkles size={15} />
            YOUR CAMPUS. CONNECTED.
          </div>

          <h1>
            Everything campus.
            <br />
            <span>One platform.</span>
          </h1>

          <p className="login-description">
            Discover events, connect with communities and
            make every campus moment count.
          </p>

          <div className="login-feature-list">

            <div className="login-feature">
              <div className="login-feature-icon">
                <GraduationCap size={21} />
              </div>
              <div>
                <h3>Student Community</h3>
                <p>Connect with clubs and fellow students.</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <CalendarDays size={21} />
              </div>
              <div>
                <h3>Campus Activities</h3>
                <p>Discover and register for exciting events.</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h3>Organized Campus</h3>
                <p>Stay updated with important announcements.</p>
              </div>
            </div>

          </div>
        </div>

        <p className="login-copyright">
          © 2027 CampusFlow. All rights reserved.
        </p>

      </section>

      <section className="login-right">

        <div className="login-form-container">

          <div className="login-mobile-brand">
            <GraduationCap size={27} />
            CampusFlow
          </div>

          <div className="login-heading">
            <span className="login-welcome-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p className="login-subtitle">
              Enter your details to continue to CampusFlow.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <label className="login-label">Login as</label>

            <div className="role-selector">

              <button
                type="button"
                className={form.role === "student" ? "role-active" : ""}
                onClick={() => {
                  setForm({ ...form, role: "student" });
                  setError("");
                }}
              >
                <GraduationCap size={19} />
                Student
              </button>

              <button
                type="button"
                className={form.role === "admin" ? "role-active" : ""}
                onClick={() => {
                  setForm({ ...form, role: "admin" });
                  setError("");
                }}
              >
                <ShieldCheck size={19} />
                Administrator
              </button>

            </div>

            <div className="login-field">
              <label className="login-label" htmlFor="email">
                Email Address
              </label>

              <div className="login-input-wrapper">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label className="login-label" htmlFor="password">
                Password
              </label>

              <div className="login-input-wrapper">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="login-register">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </div>

          {form.role === "admin" && (
            <div className="admin-demo-info">
              <ShieldCheck size={19} />
              <div>
                <strong>Administrator access</strong>
                <p>Use your registered admin credentials.</p>
              </div>
            </div>
          )}

          <div className="login-security">
            <Lock size={14} />
            CampusFlow Secure Portal
          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;
