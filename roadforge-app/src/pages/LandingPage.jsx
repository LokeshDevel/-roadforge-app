// ============================================================
// RoadForge — Landing Page
// ============================================================

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Zap, Map, Clock, Share2, ArrowRight, Sparkles } from 'lucide-react';
import './LandingPage.css';

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="landing">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <div className="container flex-between">
          <div className="nav-logo">
            <Map size={22} className="nav-logo-icon" />
            <span>RoadForge</span>
          </div>
          <div className="nav-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="container">
          {/* Floating particles */}
          <div className="hero-particles">
            <div className="particle p1"></div>
            <div className="particle p2"></div>
            <div className="particle p3"></div>
            <div className="particle p4"></div>
            <div className="particle p5"></div>
          </div>

          <div className="hero-badge">
            <Sparkles size={14} />
            <span>Powered by Gemini AI</span>
          </div>

          <h1 className="hero-title">
            Your goal.<br />
            Your path.<br />
            <span className="text-accent">Built by AI.</span>
          </h1>

          <p className="hero-subtitle">
            Turn any learning goal into a structured, Gantt-style weekly roadmap — complete
            with topics, projects, and curated resources — in under 30 seconds.
          </p>

          <div className="hero-cta-group">
            <button id="hero-cta" className="btn btn-primary btn-lg" onClick={handleCTA}>
              Get Started Free <ArrowRight size={18} />
            </button>
            <span className="hero-cta-note">No credit card required</span>
          </div>

          {/* ── Gantt preview illustration ── */}
          <div className="hero-preview">
            <div className="preview-window">
              <div className="preview-titlebar">
                <div className="preview-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="preview-title">RoadForge — Java Full Stack Roadmap</span>
              </div>
              <div className="preview-gantt">
                <div className="gantt-row">
                  <span className="gantt-label">Foundations</span>
                  <div className="gantt-bar gb-1" style={{ width: '25%' }}></div>
                </div>
                <div className="gantt-row">
                  <span className="gantt-label">Backend</span>
                  <div className="gantt-bar gb-2" style={{ width: '35%', marginLeft: '25%' }}></div>
                </div>
                <div className="gantt-row">
                  <span className="gantt-label">Frontend</span>
                  <div className="gantt-bar gb-3" style={{ width: '25%', marginLeft: '40%' }}></div>
                </div>
                <div className="gantt-row">
                  <span className="gantt-label">Full Stack</span>
                  <div className="gantt-bar gb-4" style={{ width: '20%', marginLeft: '65%' }}></div>
                </div>
                <div className="gantt-row">
                  <span className="gantt-label">Deploy</span>
                  <div className="gantt-bar gb-5" style={{ width: '15%', marginLeft: '85%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">How it works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <Zap size={24} />
              </div>
              <h3>Define Your Goal</h3>
              <p>Enter what you want to learn, your timeline, and hours per week.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Sparkles size={24} />
              </div>
              <h3>AI Generates</h3>
              <p>Gemini crafts a personalised roadmap with phases, projects & resources.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Clock size={24} />
              </div>
              <h3>Visualise the Path</h3>
              <p>See your journey on a Gantt timeline — click any phase for full detail.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Share2 size={24} />
              </div>
              <h3>Share with Anyone</h3>
              <p>Generate a public link so friends or mentors can review your plan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-inner">
            <div className="footer-brand">
              <Map size={18} className="nav-logo-icon" />
              <span>RoadForge</span>
            </div>
            <p className="footer-copy">&copy; {new Date().getFullYear()} RoadForge. Built by students, for students.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
