// ============================================================
// RoadForge — Gantt View Page
// ============================================================

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Map, ArrowLeft, Share2, RefreshCw, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getRoadmap, updateRoadmap, publishRoadmap } from '../lib/firestore';
import { generateRoadmap } from '../lib/api';
import PhasePanel from '../components/PhasePanel';
import RegenModal from '../components/RegenModal';
import toast from 'react-hot-toast';
import './GanttView.css';

export default function GanttView() {
  const { id } = useParams();
  const { user } = useAuth();

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    async function fetchRoadmap() {
      try {
        const data = await getRoadmap(user.uid, id);
        setRoadmap(data);
      } catch (err) {
        setError(err.message || 'Failed to load roadmap');
      } finally {
        setLoading(false);
      }
    }

    if (user) fetchRoadmap();
  }, [user, id]);

  const handleShare = async () => {
    try {
      // Publish to shared collection
      await publishRoadmap(user.uid, id, roadmap);
      const shareUrl = `${window.location.origin}/r/${id}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  const handleRegenerate = async () => {
    if (!roadmap) return;
    setShowRegenModal(false);
    setRegenerating(true);

    try {
      const newData = await generateRoadmap({
        goal: roadmap.goal,
        totalWeeks: roadmap.totalWeeksRequested || roadmap.total_weeks,
        hoursPerWeek: roadmap.hoursPerWeek || 10,
      });

      await updateRoadmap(user.uid, id, {
        ...newData,
        goal: roadmap.goal,
        totalWeeksRequested: roadmap.totalWeeksRequested,
        hoursPerWeek: roadmap.hoursPerWeek,
      });

      setRoadmap({ ...roadmap, ...newData });
      toast.success('Roadmap regenerated!');
    } catch (err) {
      toast.error(err.message || 'Failed to regenerate');
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="gantt-page">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="gantt-page">
        <nav className="dash-nav">
          <div className="container flex-between">
            <div className="nav-logo">
              <Map size={22} className="nav-logo-icon" />
              <span>RoadForge</span>
            </div>
            <Link to="/dashboard" className="btn btn-ghost btn-sm">
              <ArrowLeft size={16} /> Back
            </Link>
          </div>
        </nav>
        <main className="gantt-content container">
          <div className="gantt-error">
            <h2>Oops!</h2>
            <p>{error}</p>
            <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
          </div>
        </main>
      </div>
    );
  }

  const totalWeeks = roadmap.total_weeks || roadmap.totalWeeksRequested || 12;

  return (
    <div className="gantt-page">
      <nav className="dash-nav">
        <div className="container flex-between">
          <div className="nav-logo">
            <Map size={22} className="nav-logo-icon" />
            <span>RoadForge</span>
          </div>
          <div className="gantt-nav-actions">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowRegenModal(true)}
              disabled={regenerating}
            >
              {regenerating ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
              Regenerate
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleShare}>
              <Share2 size={16} /> Share
            </button>
            <Link to="/dashboard" className="btn btn-ghost btn-sm">
              <ArrowLeft size={16} /> Back
            </Link>
          </div>
        </div>
      </nav>

      <main className="gantt-content container">
        {/* Header */}
        <div className="gantt-header">
          <div>
            <h1 className="gantt-title">{roadmap.title}</h1>
            <p className="gantt-meta">
              {roadmap.goal} · {totalWeeks} weeks · {roadmap.phases?.length || 0} phases
            </p>
          </div>
        </div>

        {/* Regenerating overlay */}
        {regenerating && (
          <div className="gantt-regen-overlay">
            <Loader2 size={32} className="spin text-accent" />
            <p>Regenerating roadmap...</p>
          </div>
        )}

        {/* Gantt Chart */}
        <div className="gantt-chart-wrapper">
          {/* Week axis */}
          <div className="gantt-axis">
            <div className="gantt-axis-label"></div>
            <div className="gantt-axis-weeks">
              {Array.from({ length: totalWeeks }, (_, i) => (
                <div key={i} className="gantt-week-mark">
                  <span>W{i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Phase rows */}
          <div className="gantt-rows">
            {roadmap.phases?.map((phase, index) => {
              const startPct = ((phase.week_start - 1) / totalWeeks) * 100;
              const widthPct = ((phase.week_end - phase.week_start + 1) / totalWeeks) * 100;

              return (
                <div key={index} className="gantt-phase-row">
                  <div className="gantt-phase-label">{phase.phase_name}</div>
                  <div className="gantt-phase-track">
                    <button
                      className="gantt-phase-bar"
                      style={{
                        left: `${startPct}%`,
                        width: `${widthPct}%`,
                        background: phase.color || 'var(--accent)',
                      }}
                      onClick={() => setSelectedPhase(phase)}
                      title={`${phase.phase_name} — ${phase.weeks}`}
                    >
                      <span className="gantt-bar-text">{phase.phase_name}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Side Panel */}
      {selectedPhase && (
        <PhasePanel
          phase={selectedPhase}
          onClose={() => setSelectedPhase(null)}
        />
      )}

      {/* Regenerate Modal */}
      {showRegenModal && (
        <RegenModal
          onConfirm={handleRegenerate}
          onCancel={() => setShowRegenModal(false)}
        />
      )}
    </div>
  );
}
