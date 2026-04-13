// ============================================================
// RoadForge — Public View Page
// ============================================================

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Map, ExternalLink } from 'lucide-react';
import { getPublicRoadmap } from '../lib/firestore';
import PhasePanel from '../components/PhasePanel';
import './GanttView.css';
import './PublicView.css';

export default function PublicView() {
  const { id } = useParams();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPhase, setSelectedPhase] = useState(null);

  useEffect(() => {
    async function fetchPublicRoadmap() {
      try {
        const data = await getPublicRoadmap(id);
        setRoadmap(data);
      } catch (err) {
        setError('This roadmap could not be found or has been removed.');
      } finally {
        setLoading(false);
      }
    }

    fetchPublicRoadmap();
  }, [id]);

  if (loading) {
    return (
      <div className="public-page">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="public-page">
        <nav className="public-nav">
          <div className="container flex-between">
            <div className="nav-logo">
              <Map size={22} className="nav-logo-icon" />
              <span>RoadForge</span>
            </div>
            <span className="public-badge">Public View</span>
          </div>
        </nav>
        <main className="public-content container">
          <div className="public-error">
            <h2>Roadmap Not Found</h2>
            <p>{error}</p>
            <a href="/" className="btn btn-primary">Go to RoadForge</a>
          </div>
        </main>
      </div>
    );
  }

  const totalWeeks = roadmap.total_weeks || 12;

  return (
    <div className="public-page">
      <nav className="public-nav">
        <div className="container flex-between">
          <div className="nav-logo">
            <Map size={22} className="nav-logo-icon" />
            <span>RoadForge</span>
          </div>
          <div className="public-nav-right">
            <span className="public-badge">Public View</span>
            <a href="/" className="btn btn-primary btn-sm">
              Create Yours <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </nav>

      <main className="public-content container">
        {/* Header */}
        <div className="public-header">
          <h1 className="gantt-title">{roadmap.title}</h1>
          <p className="gantt-meta">
            {roadmap.goal} · {totalWeeks} weeks · {roadmap.phases?.length || 0} phases
          </p>
        </div>

        {/* Gantt Chart (read-only) */}
        <div className="gantt-chart-wrapper">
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

      {/* Side Panel (read-only) */}
      {selectedPhase && (
        <PhasePanel
          phase={selectedPhase}
          onClose={() => setSelectedPhase(null)}
        />
      )}
    </div>
  );
}
