
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:8080/api";

function ClientPortal() {

  // Authentication states
  const [mode, setMode] = useState("login");
  const [client, setClient] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fixflowClient"));
    } catch {
      return null;
    }
  });

  const [name, setName] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Dashboard states
  const [activeTab, setActiveTab] = useState("dashboard");
  const [complaints, setComplaints] = useState([]);
  const [complaintLoading, setComplaintLoading] = useState(false);
  const [complaintError, setComplaintError] = useState("");
  const [complaintSuccess, setComplaintSuccess] = useState("");

  // Complaint form states
  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintCategory, setComplaintCategory] = useState("");
  const [complaintDescription, setComplaintDescription] = useState("");

  // Load complaints
  const loadComplaints = useCallback(async (clientId) => {

    if (!clientId) return;

    setComplaintLoading(true);
    setComplaintError("");

    try {
      const response = await fetch(
        `${API_URL}/complaints/client/${clientId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Unable to load complaints."
        );
      }

      setComplaints(data);

    } catch (err) {
      setComplaintError(err.message);
    } finally {
      setComplaintLoading(false);
    }

  }, []);

  // Automatically load complaints after login
  useEffect(() => {
    if (client?.id) {
      loadComplaints(client.id);
    }
  }, [client?.id, loadComplaints]);

  // Registration and login
  async function handleSubmit(event) {

    event.preventDefault();

    setError("");
    setLoading(true);

    const endpoint =
      mode === "register" ? "/clients/register" : "/clients/login";

    const requestData =
      mode === "register"
        ? { name, email, password, organizationId }
        : { organizationId, email, password };

    try {

      const response = await fetch(API_URL + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestData)
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        data = responseText;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Something went wrong."
        );
      }

      localStorage.setItem("fixflowClient", JSON.stringify(data));

      setClient(data);
      setActiveTab("dashboard");

    } catch (err) {

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Check your backend."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  }

  // Submit complaint
  async function handleComplaintSubmit(event) {

    event.preventDefault();

    setComplaintError("");
    setComplaintSuccess("");
    setComplaintLoading(true);

    try {

      const response = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clientId: client.id,
          title: complaintTitle,
          category: complaintCategory,
          description: complaintDescription
        })
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        data = responseText;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : data.message || "Complaint submission failed."
        );
      }

      setComplaintSuccess(
        "Your complaint has been submitted successfully!"
      );

      setComplaintTitle("");
      setComplaintCategory("");
      setComplaintDescription("");

      await loadComplaints(client.id);

      setActiveTab("complaints");

    } catch (err) {

      setComplaintError(err.message);

    } finally {
      setComplaintLoading(false);
    }
  }

  // Logout
  function handleLogout() {

    localStorage.removeItem("fixflowClient");

    setClient(null);
    setName("");
    setEmail("");
    setPassword("");
    setOrganizationId("");

    setComplaints([]);
    setError("");
    setComplaintError("");
    setComplaintSuccess("");

    setMode("login");
    setActiveTab("dashboard");
  }

  // Calculate dashboard statistics
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    c => c.status === "PENDING"
  ).length;

  const progressComplaints = complaints.filter(
    c => c.status === "IN_PROGRESS"
  ).length;

  const resolvedComplaints = complaints.filter(
    c => c.status === "RESOLVED"
  ).length;


  // CLIENT DASHBOARD
  if (client) {

    return (

      <div className="portal-page">

        <nav className="navbar">

          <Link to="/" className="brand">
            Fix<span>Flow</span><span className="brand-dot">.</span>
          </Link>

          <button
            className="primary-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </nav>


        <main style={{
          maxWidth: "1150px",
          margin: "40px auto",
          padding: "20px"
        }}>

          {/* Welcome section */}

          <div style={{ marginBottom: "30px" }}>

            <span className="section-label">
              CLIENT DASHBOARD
            </span>

            <h1>Welcome, {client.name}!</h1>

            <p>
              Manage your complaints and track their progress.
            </p>

            <div className="client-help">

              <p>
                <strong>Organization:</strong>{" "}
                {client.organizationName}
              </p>

              <p>
                <strong>Organization ID:</strong>{" "}
                {client.organizationId}
              </p>

              <p>
                <strong>Email:</strong> {client.email}
              </p>

            </div>

          </div>


          {/* Navigation */}

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "30px"
          }}>

            <button
              className="primary-button"
              onClick={() => setActiveTab("dashboard")}
            >
              Dashboard
            </button>

            <button
              className="primary-button"
              onClick={() => {
                setActiveTab("submit");
                setComplaintError("");
                setComplaintSuccess("");
              }}
            >
              + Submit Complaint
            </button>

            <button
              className="primary-button"
              onClick={() => {
                setActiveTab("complaints");
                loadComplaints(client.id);
              }}
            >
              My Complaints
            </button>

          </div>


          {/* DASHBOARD OVERVIEW */}

          {activeTab === "dashboard" && (

            <div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "18px",
                marginBottom: "30px"
              }}>

                <div className="auth-card">
                  <h2>{totalComplaints}</h2>
                  <p>Total Complaints</p>
                </div>

                <div className="auth-card">
                  <h2>{pendingComplaints}</h2>
                  <p>Pending Complaints</p>
                </div>

                <div className="auth-card">
                  <h2>{progressComplaints}</h2>
                  <p>In Progress</p>
                </div>

                <div className="auth-card">
                  <h2>{resolvedComplaints}</h2>
                  <p>Resolved Complaints</p>
                </div>

              </div>


              <div className="auth-card">

                <h2>Have an issue?</h2>

                <p>
                  Submit your complaint directly to your
                  organization. Your organization will review
                  and manage your complaint.
                </p>

                <button
                  className="primary-button"
                  onClick={() => {
                    setActiveTab("submit");
                    setComplaintError("");
                    setComplaintSuccess("");
                  }}
                >
                  Submit a Complaint →
                </button>

              </div>

            </div>

          )}


          {/* SUBMIT COMPLAINT */}

          {activeTab === "submit" && (

            <div className="auth-card">

              <h2>Submit a Complaint</h2>

              <p>
                Provide the details of your issue below.
              </p>

              {complaintError && (
                <div className="form-message" role="alert">
                  {complaintError}
                </div>
              )}

              {complaintSuccess && (
                <div className="form-message" role="status">
                  {complaintSuccess}
                </div>
              )}


              <form
                className="portal-form"
                onSubmit={handleComplaintSubmit}
              >

                <label>Complaint Title</label>

                <input
                  type="text"
                  placeholder="Enter complaint title"
                  value={complaintTitle}
                  onChange={e => setComplaintTitle(e.target.value)}
                  maxLength={255}
                  required
                />


                <label>Complaint Category</label>

                <select
                  value={complaintCategory}
                  onChange={e => setComplaintCategory(e.target.value)}
                  required
                >

                  <option value="">Select category</option>
                  <option value="Service">Service Issue</option>
                  <option value="Product">Product Issue</option>
                  <option value="Staff">Staff Behaviour</option>
                  <option value="Technical">Technical Issue</option>
                  <option value="Billing">Billing Issue</option>
                  <option value="Other">Other</option>

                </select>


                <label>Complaint Description</label>

                <textarea
                  placeholder="Describe your complaint in detail..."
                  value={complaintDescription}
                  onChange={e => setComplaintDescription(e.target.value)}
                  rows={6}
                  maxLength={3000}
                  required
                />


                <button
                  type="submit"
                  className="primary-button full-button"
                  disabled={complaintLoading}
                >

                  {complaintLoading
                    ? "Submitting..."
                    : "Submit Complaint →"}

                </button>

              </form>

            </div>

          )}


          {/* MY COMPLAINTS */}

          {activeTab === "complaints" && (

            <div>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "15px",
                marginBottom: "20px"
              }}>

                <div>
                  <h2>My Complaints</h2>
                  <p>View and track your submitted complaints.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => loadComplaints(client.id)}
                  disabled={complaintLoading}
                >
                  {complaintLoading ? "Loading..." : "Refresh"}
                </button>

              </div>


              {complaintError && (
                <div className="form-message" role="alert">
                  {complaintError}
                </div>
              )}


              {complaintSuccess && (
                <div className="form-message" role="status">
                  {complaintSuccess}
                </div>
              )}


              {complaintLoading && complaints.length === 0 && (
                <div className="auth-card">
                  Loading complaints...
                </div>
              )}


              {!complaintLoading && complaints.length === 0 && (

                <div className="auth-card">

                  <h3>No complaints yet</h3>

                  <p>
                    You haven't submitted any complaints.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => setActiveTab("submit")}
                  >
                    Submit Your First Complaint
                  </button>

                </div>

              )}


              <div style={{
                display: "grid",
                gap: "18px"
              }}>

                {complaints.map(complaint => (

                  <div
                    className="auth-card"
                    key={complaint.id}
                  >

                    <h3>{complaint.title}</h3>

                    <p>
                      <strong>Complaint ID:</strong>{" "}
                      #{complaint.id}
                    </p>

                    <p>
                      <strong>Category:</strong>{" "}
                      {complaint.category}
                    </p>

                    <p>
                      <strong>Description:</strong>
                    </p>

                    <p>{complaint.description}</p>

                    <p>
                      <strong>Organization:</strong>{" "}
                      {complaint.organizationName}
                    </p>

                    <p>
                      <strong>Status:</strong>{" "}

                      <span style={{
                        fontWeight: "bold",
                        color:
                          complaint.status === "RESOLVED"
                            ? "green"
                            : complaint.status === "IN_PROGRESS"
                              ? "#d97706"
                              : "#64748b"
                      }}>

                        {(complaint.status || "PENDING")
                          .replace("_", " ")}

                      </span>

                    </p>

                    <p>
                      <small>
                        Submitted:{" "}
                        {complaint.createdAt
                          ? new Date(complaint.createdAt)
                              .toLocaleString()
                          : "Date unavailable"}
                      </small>
                    </p>

                  </div>

                ))}

              </div>

            </div>

          )}

        </main>

      </div>

    );

  }


  // CLIENT LOGIN AND REGISTRATION PAGE

  return (

    <div className="portal-page">

      <nav className="navbar">

        <Link to="/" className="brand">
          Fix<span>Flow</span><span className="brand-dot">.</span>
        </Link>

        <Link to="/" className="back-link">
          <span>←</span> Back to home
        </Link>

      </nav>


      <main className="portal-layout client-layout">

        <section className="portal-intro">

          <span className="eyebrow">
            <span className="status-dot" />
            CLIENT PORTAL
          </span>

          <h1>
            Speak up.
            <br />
            Be <span>heard.</span>
          </h1>

          <p>
            Your concerns deserve attention. Connect with your
            organization, submit complaints and track their progress.
          </p>


          <div className="client-steps">

            <div className="client-step">
              <div className="step-number">01</div>

              <div>
                <strong>Find your organization</strong>
                <p>Enter the unique Organization ID.</p>
              </div>
            </div>


            <div className="client-step">
              <div className="step-number">02</div>

              <div>
                <strong>Create your account</strong>
                <p>Register using your name, email and password.</p>
              </div>
            </div>


            <div className="client-step">
              <div className="step-number">03</div>

              <div>
                <strong>Report your concern</strong>
                <p>Submit complaints and track updates.</p>
              </div>
            </div>

          </div>

        </section>


        {/* AUTHENTICATION CARD */}

        <section className="auth-card">

          <div className="card-heading">

            <span className="section-label">
              CLIENT ACCESS
            </span>

            <h2>
              {mode === "login"
                ? "Welcome to FixFlow"
                : "Create your account"}
            </h2>

            <p>
              {mode === "login"
                ? "Sign in to access your organization's portal."
                : "Register using your organization's unique ID."}
            </p>

          </div>


          {/* LOGIN AND REGISTER TABS */}

          <div style={{
            display: "flex",
            gap: "10px",
            marginBottom: "22px"
          }}>

            <button
              type="button"
              className="primary-button"
              style={{
                flex: 1,
                opacity: mode === "login" ? 1 : 0.5
              }}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Login
            </button>


            <button
              type="button"
              className="primary-button"
              style={{
                flex: 1,
                opacity: mode === "register" ? 1 : 0.5
              }}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Register
            </button>

          </div>


          {error && (
            <div className="form-message" role="alert">
              <span>!</span>
              {error}
            </div>
          )}


          {/* AUTH FORM */}

          <form
            onSubmit={handleSubmit}
            className="portal-form"
          >

            {mode === "register" && (

              <>
                <label htmlFor="client-name">
                  Full Name
                </label>

                <input
                  id="client-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </>

            )}


            <label htmlFor="client-org-id">
              Organization ID
            </label>

            <input
              id="client-org-id"
              type="text"
              placeholder="Enter Organization ID"
              value={organizationId}
              onChange={e =>
                setOrganizationId(e.target.value.toUpperCase())
              }
              required
            />


            <label htmlFor="client-email">
              Email Address
            </label>

            <input
              id="client-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />


            <label htmlFor="client-password">
              Password
            </label>

            <input
              id="client-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={mode === "register" ? 8 : undefined}
              autoComplete={
                mode === "register"
                  ? "new-password"
                  : "current-password"
              }
              required
            />


            <button
              type="submit"
              className="primary-button full-button"
              disabled={loading}
            >

              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Access Client Portal →"
                  : "Create Account →"}

            </button>

          </form>


          <div className="client-help">

            <span className="help-icon">i</span>

            <p>
              Don't have an Organization ID? Contact your
              organization to get its unique FixFlow ID.
            </p>

          </div>


          <div className="card-bottom">

            <span className="secure-icon">◈</span>

            Your voice matters. Every complaint counts.

          </div>

        </section>

      </main>


      <footer className="portal-footer">

        <span>© 2026 FixFlow</span>

        <span>
          Better communication. Smarter resolution.
        </span>

      </footer>

    </div>

  );

}

export default ClientPortal;
