
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap, User, Mail, Phone, Lock, Eye, EyeOff,
  IdCard, BookOpen, ShieldCheck, ArrowRight
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    studentId: "",
    email: "",
    phone: "",
    department: "",
    year: "",
    password: "",
    confirmPassword: "",
    terms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.studentId.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.department ||
      !form.year ||
      !form.password ||
      !form.confirmPassword ||
      !form.terms
    ) {
      setError("Please complete all fields and accept the terms.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName: form.name.trim(),
            studentId: form.studentId.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            department: form.department,
            year: form.year,
            password: form.password
          })
        }
      );

      const data = await response.json();

      console.log("Registration response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      alert("Student account created successfully! Please log in.");

      navigate("/login", { replace: true });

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
    <div className="register-page">

      <section className="register-left">

        <Link to="/login" className="register-brand">
          <div className="register-brand-icon">
            <GraduationCap size={26} />
          </div>
          <span>Campus<span>Flow</span></span>
        </Link>

        <div className="register-hero">

          <span className="register-tag">
            <ShieldCheck size={15} />
            YOUR CAMPUS. YOUR COMMUNITY.
          </span>

          <h1>
            Your campus life.
            <br />
            <span>Starts here.</span>
          </h1>

          <p>
            Create your account and become part of a connected
            campus community. Discover opportunities, meet
            people and never miss a campus moment.
          </p>

          <div className="register-benefits">

            <div>
              <span><BookOpen size={20} /></span>
              <p>
                <strong>Explore opportunities</strong>
                <small>Find events, workshops and activities.</small>
              </p>
            </div>

            <div>
              <span><User size={20} /></span>
              <p>
                <strong>Build connections</strong>
                <small>Join clubs and connect with students.</small>
              </p>
            </div>

            <div>
              <span><ShieldCheck size={20} /></span>
              <p>
                <strong>One campus account</strong>
                <small>Keep your campus activities organized.</small>
              </p>
            </div>

          </div>
        </div>

        <p className="register-copyright">
          © 2027 CampusFlow. All rights reserved.
        </p>

      </section>

      <section className="register-right">

        <div className="register-card">

          <div className="register-mobile-brand">
            <GraduationCap size={26} />
            CampusFlow
          </div>

          <div className="register-heading">
            <span>GET STARTED</span>
            <h2>Create Your Account</h2>
            <p>Join your campus community with CampusFlow.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-section-title">
              <User size={17} />
              Personal Information
            </div>

            <div className="register-grid">

              <div className="register-field register-full">
                <label htmlFor="name">Full Name</label>
                <div className="register-input">
                  <User size={18} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="studentId">Student ID / Roll Number</label>
                <div className="register-input">
                  <IdCard size={18} />
                  <input
                    id="studentId"
                    name="studentId"
                    type="text"
                    placeholder="Enter student ID"
                    value={form.studentId}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="phone">Phone Number</label>
                <div className="register-input">
                  <Phone size={18} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    maxLength="10"
                    placeholder="10-digit number"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="register-field register-full">
                <label htmlFor="email">Email Address</label>
                <div className="register-input">
                  <Mail size={18} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your college email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

            </div>

            <div className="register-section-title">
              <BookOpen size={17} />
              Academic Information
            </div>

            <div className="register-grid">

              <div className="register-field">
                <label htmlFor="department">Department</label>
                <select
                  id="department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  <option value="">Select Department</option>
                  <option>Information Technology</option>
                  <option>Computer Science</option>
                  <option>Electronics and Communication</option>
                  <option>Electrical Engineering</option>
                  <option>Mechanical Engineering</option>
                  <option>Civil Engineering</option>
                </select>
              </div>

              <div className="register-field">
                <label htmlFor="year">Year of Study</label>
                <select
                  id="year"
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                >
                  <option value="">Select Year</option>
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>

            </div>

            <div className="register-section-title">
              <Lock size={17} />
              Account Security
            </div>

            <div className="register-grid">

              <div className="register-field">
                <label htmlFor="password">Password</label>
                <div className="register-input">
                  <Lock size={18} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create password"
                    value={form.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="register-input">
                  <Lock size={18} />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

            </div>

            <label className="register-terms">
              <input
                type="checkbox"
                name="terms"
                checked={form.terms}
                onChange={handleChange}
              />
              <span>
                I agree to the <a href="#terms">Terms and Conditions</a>.
              </span>
            </label>

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Student Account"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="register-login">
            Already have an account?
            <Link to="/login"> Sign In</Link>
          </div>

          <div className="register-security">
            <Lock size={13} />
            CampusFlow Secure Portal
          </div>

        </div>

      </section>

    </div>
  );
}

export default Register;
