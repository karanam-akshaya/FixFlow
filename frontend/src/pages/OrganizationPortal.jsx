import { Fragment, useState, useEffect, useMemo } from "react";

const API_URL = "http://localhost:8080/api";

export default function OrganizationPortal() {
    const [mode, setMode] = useState("register");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [result, setResult] = useState(null);

    const [organization, setOrganization] = useState(() => {
        const saved = localStorage.getItem("fixflowOrganization");
        return saved ? JSON.parse(saved) : null;
    });

    const [complaints, setComplaints] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [expandedComplaintId, setExpandedComplaintId] = useState(null);
    const [updatingComplaintId, setUpdatingComplaintId] = useState(null);

    // AI complaint report state
    const [aiReport, setAiReport] = useState(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState("");

    // Register and login
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setResult(null);
        setLoading(true);

        const endpoint =
            mode === "register"
                ? "/organizations/register"
                : "/organizations/login";

        const requestBody =
            mode === "register"
                ? { name, email, password }
                : { email, password };

        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    typeof data === "string"
                        ? data
                        : data?.message || "Something went wrong."
                );
            }

            if (mode === "login") {
                if (!data.id) {
                    throw new Error("Organization database ID is missing.");
                }

                localStorage.setItem(
                    "fixflowOrganization",
                    JSON.stringify(data)
                );

                setOrganization(data);
            } else {
                setResult(data);
                setName("");
                setEmail("");
                setPassword("");
            }
        } catch (err) {
            setError(err.message || "Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    // Load organization complaints
    useEffect(() => {
        if (!organization?.id) return;

        const fetchComplaints = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/complaints/organization/${organization.id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error("Unable to load complaints.");
                }

                setComplaints(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchComplaints();
    }, [organization]);

    // Generate an AI report for this organization's complaints
    const generateAIReport = async () => {
        if (!organization?.id) return;

        try {
            setAiLoading(true);
            setAiError("");
            setAiReport(null);

            const response = await fetch(
                `${API_URL}/ai/organization/${organization.id}/report`
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.error || data.message || "Unable to generate AI report."
                );
            }

            setAiReport(data);
        } catch (err) {
            setAiError(err.message || "Unable to connect to the AI service.");
        } finally {
            setAiLoading(false);
        }
    };

    // Update complaint status
    const handleStatusUpdate = async (complaint) => {
        const currentStatus = complaint.status?.toUpperCase();

        const nextStatus =
            currentStatus === "PENDING"
                ? "IN_PROGRESS"
                : currentStatus === "IN_PROGRESS"
                    ? "RESOLVED"
                    : null;

        if (!nextStatus) return;

        try {
            setUpdatingComplaintId(complaint.id);
            setError("");

            const response = await fetch(
                `${API_URL}/complaints/organization/${organization.id}/${complaint.id}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: nextStatus,
                    }),
                }
            );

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
                        : data?.message || "Unable to update complaint status."
                );
            }

            setComplaints((previousComplaints) =>
                previousComplaints.map((item) =>
                    item.id === data.id ? data : item
                )
            );
        } catch (err) {
            setError(err.message || "Unable to update complaint status.");
        } finally {
            setUpdatingComplaintId(null);
        }
    };

    // Complaint statistics
    const total = complaints.length;

    const pending = complaints.filter(
        (c) => c.status?.toUpperCase() === "PENDING"
    ).length;

    const inProgress = complaints.filter(
        (c) => c.status?.toUpperCase() === "IN_PROGRESS"
    ).length;

    const resolved = complaints.filter(
        (c) => c.status?.toUpperCase() === "RESOLVED"
    ).length;

    // Most frequent complaint categories
    const frequentComplaints = useMemo(() => {
        const counts = {};

        complaints.forEach((complaint) => {
            const category = complaint.category || "Other";
            counts[category] = (counts[category] || 0) + 1;
        });

        return Object.entries(counts)
            .filter(([, count]) => count > 2)
            .sort((a, b) => b[1] - a[1]);
    }, [complaints]);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("fixflowOrganization");
        setOrganization(null);
        setComplaints([]);
        setAiReport(null);
        setAiError("");
        setMode("login");
        setError("");
        setExpandedComplaintId(null);
    };

    // Registration success screen
    if (result) {
        return (
            <div className="organization-portal">
                <div className="organization-card success-card">
                    <div className="success-icon">✓</div>

                    <h1>Organization Registered!</h1>

                    <p>
                        Your FixFlow organization account has been created.
                    </p>

                    <div className="organization-details">
                        <div>
                            <span>Organization Name</span>
                            <strong>{result.name}</strong>
                        </div>

                        <div>
                            <span>Organization ID</span>
                            <strong>{result.organizationId}</strong>
                        </div>

                        <div>
                            <span>Email</span>
                            <strong>{result.email}</strong>
                        </div>
                    </div>

                    <p className="organization-note">
                        Save your Organization ID. Clients will need it
                        to submit complaints to your organization.
                    </p>

                    <button
                        className="primary-button"
                        onClick={() => {
                            setResult(null);
                            setMode("login");
                        }}
                    >
                        Continue to Login
                    </button>
                </div>
            </div>
        );
    }

    // Organization dashboard
    if (organization) {
        return (
            <div className="organization-dashboard">
                <header className="dashboard-header">
                    <div>
                        <h1>FixFlow Dashboard</h1>
                        <p>Welcome, {organization.name}</p>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </header>

                <section className="dashboard-welcome">
                    <div>
                        <h2>Organization Overview</h2>
                        <p>
                            Monitor and manage your customer complaints.
                        </p>
                    </div>

                    <div className="organization-id-box">
                        <span>Organization ID</span>
                        <strong>{organization.organizationId}</strong>
                    </div>
                </section>

                {error && (
                    <div className="error-message">{error}</div>
                )}

                <section className="dashboard-stats">
                    <div className="stat-card">
                        <span>Total Complaints</span>
                        <h2>{total}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Pending</span>
                        <h2>{pending}</h2>
                    </div>

                    <div className="stat-card">
                        <span>In Progress</span>
                        <h2>{inProgress}</h2>
                    </div>

                    <div className="stat-card">
                        <span>Resolved</span>
                        <h2>{resolved}</h2>
                    </div>
                </section>

                <section className="frequent-section">
                    <h2>AI Complaint Intelligence</h2>
                    <p>
                        Find similar complaints, group common issues, and understand
                        their severity and priority with Gemini AI.
                    </p>

                    <button
                        type="button"
                        className="primary-button"
                        onClick={generateAIReport}
                        disabled={aiLoading || complaints.length === 0}
                    >
                        {aiLoading ? "Analyzing Complaints..." : "Generate AI Report"}
                    </button>

                    {complaints.length === 0 && (
                        <p className="empty-state">
                            Submit complaints before generating an AI report.
                        </p>
                    )}

                    {aiError && (
                        <div className="error-message" style={{ marginTop: "15px" }}>
                            {aiError}
                        </div>
                    )}

                    {aiLoading && (
                        <p style={{ marginTop: "15px" }}>
                            Gemini is analyzing your organization's complaints. Please wait...
                        </p>
                    )}

                    {aiReport?.message && (
                        <div className="empty-state" style={{ marginTop: "15px" }}>
                            {aiReport.message}
                        </div>
                    )}

                    {Array.isArray(aiReport?.groups) && aiReport.groups.length > 0 && (
                        <div style={{ marginTop: "24px" }}>
                            <h3>
                                Identified Issue Groups: {aiReport.groups.length}
                            </h3>

                            <div className="frequent-grid" style={{ marginTop: "15px" }}>
                                {aiReport.groups.map((group, index) => (
                                    <div
                                        className="frequent-card"
                                        key={`${group.groupTitle || "group"}-${index}`}
                                        style={{
                                            textAlign: "left",
                                            minWidth: "260px",
                                            flex: "1 1 300px",
                                            padding: "20px",
                                        }}
                                    >
                                        <h3>{group.groupTitle || `Issue Group ${index + 1}`}</h3>

                                        <p>
                                            <strong>Complaint IDs:</strong>{" "}
                                            {Array.isArray(group.complaintIds)
                                                ? group.complaintIds.join(", ")
                                                : "Not provided"}
                                        </p>

                                        <p><strong>Combined Summary</strong></p>
                                        <p>{group.summary || "No summary available."}</p>

                                        <div style={{ marginTop: "16px" }}>
                                            <p>
                                                <strong>Severity: </strong>
                                                {group.severity || "Not classified"}
                                            </p>
                                            <small>{group.severityReason || ""}</small>
                                        </div>

                                        <div style={{ marginTop: "12px" }}>
                                            <p>
                                                <strong>Priority: </strong>
                                                {group.priority || "Not classified"}
                                            </p>
                                            <small>{group.priorityReason || ""}</small>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                <section className="frequent-section">
                    <h2>Most Frequent Complaints</h2>
                    <p>Categories with more than 2 complaints.</p>

                    {frequentComplaints.length === 0 ? (
                        <div className="empty-state">
                            No category has received more than 2 complaints yet.
                        </div>
                    ) : (
                        <div className="frequent-grid">
                            {frequentComplaints.map(([category, count]) => (
                                <div className="frequent-card" key={category}>
                                    <span>{category}</span>
                                    <strong>{count}</strong>
                                    <small>Complaints</small>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="complaints-section">
                    <h2>All Complaints</h2>

                    {loading ? (
                        <p>Loading complaints...</p>
                    ) : complaints.length === 0 ? (
                        <div className="empty-state">
                            No complaints have been submitted yet.
                        </div>
                    ) : (
                        <div className="complaints-table-wrapper">
                            <table className="complaints-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Client</th>
                                        <th>Email</th>
                                        <th>Title</th>
                                        <th>Category</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {complaints.map((complaint) => (
                                        <Fragment key={complaint.id}>
                                            <tr>
                                                <td>#{complaint.id}</td>
                                                <td>{complaint.clientName}</td>
                                                <td>{complaint.clientEmail}</td>
                                                <td>{complaint.title}</td>
                                                <td>{complaint.category}</td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${complaint.status?.toLowerCase().replace("_", "-")}`}
                                                    >
                                                        {complaint.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    {complaint.createdAt
                                                        ? new Date(
                                                            complaint.createdAt
                                                        ).toLocaleDateString()
                                                        : "-"}
                                                </td>

                                                <td
                                                    style={{
                                                        minWidth: "250px",
                                                        verticalAlign: "middle",
                                                    }}
                                                >
                                                    <div
                                                        className="complaint-actions"
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "flex-start",
                                                            gap: "10px",
                                                            flexWrap: "wrap",
                                                            width: "100%",
                                                        }}
                                                    >
                                                        {complaint.status?.toUpperCase() === "PENDING" && (
                                                            <button
                                                                type="button"
                                                                className="status-action-button start-button"
                                                                style={{
                                                                    width: "auto",
                                                                    flex: "0 0 auto",
                                                                    whiteSpace: "nowrap",
                                                                    margin: 0,
                                                                }}
                                                                onClick={() =>
                                                                    handleStatusUpdate(complaint)
                                                                }
                                                                disabled={
                                                                    updatingComplaintId === complaint.id
                                                                }
                                                            >
                                                                {updatingComplaintId === complaint.id
                                                                    ? "Updating..."
                                                                    : "Start Working"}
                                                            </button>
                                                        )}

                                                        {complaint.status?.toUpperCase() === "IN_PROGRESS" && (
                                                            <button
                                                                type="button"
                                                                className="status-action-button resolve-button"
                                                                style={{
                                                                    width: "auto",
                                                                    flex: "0 0 auto",
                                                                    whiteSpace: "nowrap",
                                                                    margin: 0,
                                                                }}
                                                                onClick={() =>
                                                                    handleStatusUpdate(complaint)
                                                                }
                                                                disabled={
                                                                    updatingComplaintId === complaint.id
                                                                }
                                                            >
                                                                {updatingComplaintId === complaint.id
                                                                    ? "Updating..."
                                                                    : "Mark as Resolved"}
                                                            </button>
                                                        )}

                                                        {complaint.status?.toUpperCase() === "RESOLVED" && (
                                                            <span className="resolved-label">
                                                                <span>✓</span> Completed
                                                            </span>
                                                        )}

                                                        <button
                                                            type="button"
                                                            className="read-description-button"
                                                            style={{
                                                                width: "auto",
                                                                flex: "0 0 auto",
                                                                whiteSpace: "nowrap",
                                                                margin: 0,
                                                            }}
                                                            aria-expanded={
                                                                expandedComplaintId === complaint.id
                                                            }
                                                            onClick={() =>
                                                                setExpandedComplaintId(
                                                                    expandedComplaintId === complaint.id
                                                                        ? null
                                                                        : complaint.id
                                                                )
                                                            }
                                                        >
                                                            {expandedComplaintId === complaint.id
                                                                ? "Hide Description"
                                                                : "Read Complaint"}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {expandedComplaintId === complaint.id && (
                                                <tr className="description-row">
                                                    <td colSpan="8">
                                                        <div className="complaint-description">
                                                            <strong>
                                                                Complaint Description
                                                            </strong>

                                                            <p>
                                                                {complaint.description}
                                                            </p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        );
    }

    // Registration and login
    return (
        <div className="organization-portal">
            <div className="organization-card">
                <div className="portal-logo">
                    <span>F</span>
                </div>

                <h1>
                    {mode === "register"
                        ? "Create Organization Account"
                        : "Organization Login"}
                </h1>

                <p className="portal-subtitle">
                    {mode === "register"
                        ? "Register your organization on FixFlow."
                        : "Access your organization's complaint dashboard."}
                </p>

                <div className="portal-tabs">
                    <button
                        className={mode === "register" ? "active" : ""}
                        onClick={() => setMode("register")}
                        type="button"
                    >
                        Register
                    </button>

                    <button
                        className={mode === "login" ? "active" : ""}
                        onClick={() => setMode("login")}
                        type="button"
                    >
                        Login
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {mode === "register" && (
                        <div className="form-group">
                            <label>Organization Name</label>

                            <input
                                type="text"
                                placeholder="Enter organization name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            maxLength={72}
                            required
                        />
                    </div>

                    {error && (
                        <div className="error-message">{error}</div>
                    )}

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : mode === "register"
                                ? "Create Account"
                                : "Login"}
                    </button>
                </form>

                <p className="portal-footer">
                    {mode === "register"
                        ? "Already registered?"
                        : "Don't have an account?"}

                    <button
                        type="button"
                        onClick={() =>
                            setMode(
                                mode === "register" ? "login" : "register"
                            )
                        }
                    >
                        {mode === "register" ? "Login" : "Register"}
                    </button>
                </p>
            </div>
        </div>
    );
}
