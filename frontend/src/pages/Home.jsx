
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          Fix<span>Flow</span><span className="brand-dot">.</span>
        </Link>

        <div className="nav-right">
          <a href="#features">Features</a>
          <Link to="/organization" className="nav-button">
            Get Started ↗
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="status-dot" />
              SMART COMPLAINT MANAGEMENT
            </div>

            <h1>
              Every complaint
              <br />
              deserves a <span>solution.</span>
            </h1>

            <p className="hero-description">
              A smarter way to report issues, manage complaints, and turn
              feedback into meaningful action. One platform, better outcomes.
            </p>

            <div className="hero-actions">
              <Link to="/organization" className="primary-button">
                Organization Portal <span>↗</span>
              </Link>

              <Link to="/client" className="secondary-button">
                Client Portal <span>→</span>
              </Link>
            </div>

            <div className="hero-note">
              <span className="note-icon">✓</span>
              Organized complaints. Clear progress. Better resolutions.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow" />

            <div className="dashboard-card">
              <div className="dashboard-top">
                <div>
                  <span className="dashboard-label">YOUR WORKSPACE</span>
                  <h3>Complaint overview</h3>
                </div>
                <span className="dashboard-icon">↗</span>
              </div>

              <div className="dashboard-banner">
                <div className="banner-icon">✳</div>
                <div>
                  <strong>Every issue matters.</strong>
                  <p>Track it. Understand it. Resolve it.</p>
                </div>
              </div>

              <div className="mini-stats">
                <div className="mini-stat">
                  <span className="stat-icon purple">▤</span>
                  <div>
                    <strong>Report</strong>
                    <small>Share an issue</small>
                  </div>
                </div>

                <div className="mini-stat">
                  <span className="stat-icon green">✓</span>
                  <div>
                    <strong>Review</strong>
                    <small>Understand complaints</small>
                  </div>
                </div>

                <div className="mini-stat">
                  <span className="stat-icon orange">↗</span>
                  <div>
                    <strong>Resolve</strong>
                    <small>Take action</small>
                  </div>
                </div>
              </div>

              <div className="dashboard-bottom">
                <span className="live-indicator" />
                Built for organizations and their communities
              </div>
            </div>

            <div className="floating-card floating-top">
              <span className="float-check">✓</span>
              <div>
                <strong>One platform</strong>
                <small>Connected and organized</small>
              </div>
            </div>

            <div className="floating-card floating-bottom">
              <span className="float-sparkle">✦</span>
              <div>
                <strong>Better communication</strong>
                <small>Clear complaint tracking</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-label">HOW FIXFLOW HELPS</span>
            <h2>From reporting to resolution.</h2>
            <p>Everything you need to make complaint management simpler.</p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon feature-purple">01</div>
              <h3>Report with ease</h3>
              <p>
                Give clients a simple way to communicate problems and submit
                complaints to their organization.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon feature-green">02</div>
              <h3>Manage every issue</h3>
              <p>
                Keep complaints organized, review reported issues, and
                maintain a clear record of client feedback.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon feature-orange">03</div>
              <h3>Move toward resolution</h3>
              <p>
                Give organizations a central place to review complaints,
                update statuses, and manage their progress.
              </p>
            </article>
          </div>
        </section>

        <section className="bottom-cta">
          <div>
            <span className="section-label">READY TO GET STARTED?</span>
            <h2>Let's make every complaint count.</h2>
          </div>

          <Link to="/organization" className="primary-button">
            Create your workspace <span>↗</span>
          </Link>
        </section>
      </main>

      <footer className="site-footer">
        <Link to="/" className="brand">
          Fix<span>Flow</span><span className="brand-dot">.</span>
        </Link>
        <p>Better communication. Smarter resolution.</p>
        <small>© 2026 FixFlow</small>
      </footer>
    </div>
  );
}

export default Home;

