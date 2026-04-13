// ============================================================
// RoadForge — Dashboard Page
// ============================================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logout } from '../lib/auth';
import { getUserRoadmaps, deleteRoadmap } from '../lib/firestore';
import { Map, Plus, LogOut, Calendar, Clock, ArrowRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRoadmaps() {
      try {
        const data = await getUserRoadmaps(user.uid);
        setRoadmaps(data);
      } catch (err) {
        console.error('Failed to fetch roadmaps:', err);
      } finally {
        setLoading(false);
      }
    }

    if (user) fetchRoadmaps();
  }, [user]);

  const handleLogout = async () => {
    await logout();
  };

  const handleDelete = async (e, roadmapId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm('Delete this roadmap? This action cannot be undone.')) return;

    try {
      await deleteRoadmap(user.uid, roadmapId);
      setRoadmaps((prev) => prev.filter((r) => r.id !== roadmapId));
      toast.success('Roadmap deleted');
    } catch (err) {
      toast.error('Failed to delete roadmap');
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="dashboard-page">
      <nav className="dash-nav">
        <div className="container flex-between">
          <div className="nav-logo">
            <Map size={22} className="nav-logo-icon" />
            <span>RoadForge</span>
          </div>
          <div className="dash-nav-right">
            {user?.photoURL && (
              <img
                src={user.photoURL}
                alt={user.displayName}
                className="dash-avatar"
              />
            )}
            <span className="dash-user-name">{user?.displayName}</span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="dash-content container">
        <div className="dash-header">
          <h1>Your Roadmaps</h1>
          <Link to="/new" className="btn btn-primary">
            <Plus size={18} /> New Roadmap
          </Link>
        </div>

        {loading ? (
          <div className="dash-loading">
            <div className="loading-spinner"></div>
          </div>
        ) : roadmaps.length === 0 ? (
          <div className="dash-empty">
            <div className="dash-empty-icon">
              <Map size={48} />
            </div>
            <h2>No roadmaps yet</h2>
            <p>Create your first AI-powered learning roadmap to get started.</p>
            <Link to="/new" className="btn btn-primary">
              <Plus size={18} /> Create your first roadmap
            </Link>
          </div>
        ) : (
          <div className="dash-grid">
            {roadmaps.map((rm) => (
              <Link
                key={rm.id}
                to={`/roadmap/${rm.id}`}
                className="roadmap-card card"
              >
                <div className="rc-header">
                  <h3 className="rc-title">{rm.title}</h3>
                  <button
                    className="rc-delete"
                    onClick={(e) => handleDelete(e, rm.id)}
                    aria-label="Delete roadmap"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <p className="rc-goal">{rm.goal}</p>

                <div className="rc-meta">
                  <span className="rc-meta-item">
                    <Clock size={14} />
                    {rm.total_weeks || rm.totalWeeksRequested} weeks
                  </span>
                  <span className="rc-meta-item">
                    <Calendar size={14} />
                    {formatDate(rm.createdAt)}
                  </span>
                </div>

                {/* Mini phase indicators */}
                <div className="rc-phases">
                  {rm.phases?.slice(0, 6).map((phase, i) => (
                    <div
                      key={i}
                      className="rc-phase-dot"
                      style={{ background: phase.color }}
                      title={phase.phase_name}
                    ></div>
                  ))}
                </div>

                <div className="rc-view">
                  View Roadmap <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
