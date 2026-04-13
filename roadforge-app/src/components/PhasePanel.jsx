// ============================================================
// RoadForge — Phase Side Panel
// ============================================================

import { useEffect, useRef } from 'react';
import { X, Hammer, ExternalLink, Video, FileText, BookOpen } from 'lucide-react';
import './PhasePanel.css';

const TYPE_ICONS = {
  video: Video,
  docs: FileText,
  article: BookOpen,
};

const TYPE_COLORS = {
  video: '#f59e0b',
  docs: '#6366f1',
  article: '#06b6d4',
};

export default function PhasePanel({ phase, onClose }) {
  const panelRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="panel-backdrop" onClick={handleBackdropClick}>
      <aside className="phase-panel" ref={panelRef}>
        {/* Header */}
        <div className="panel-header" style={{ borderLeftColor: phase.color }}>
          <div>
            <h2 className="panel-title">{phase.phase_name}</h2>
            <span className="panel-weeks">{phase.weeks}</span>
          </div>
          <button className="panel-close" onClick={onClose} aria-label="Close panel">
            <X size={20} />
          </button>
        </div>

        <div className="panel-body">
          {/* Topics */}
          <section className="panel-section">
            <h4 className="panel-section-title">Topics</h4>
            <ul className="panel-topics">
              {phase.topics?.map((topic, i) => (
                <li key={i} className="panel-topic-item">
                  <span className="topic-dot" style={{ background: phase.color }}></span>
                  {topic}
                </li>
              ))}
            </ul>
          </section>

          {/* Mini Project */}
          {phase.project && (
            <section className="panel-section">
              <h4 className="panel-section-title">Mini Project</h4>
              <div className="panel-project-card">
                <Hammer size={18} className="project-icon" />
                <p>{phase.project}</p>
              </div>
            </section>
          )}

          {/* Resources */}
          {phase.resources?.length > 0 && (
            <section className="panel-section">
              <h4 className="panel-section-title">Resources</h4>
              <div className="panel-resources">
                {phase.resources.map((resource, i) => {
                  const TypeIcon = TYPE_ICONS[resource.type] || FileText;
                  const typeColor = TYPE_COLORS[resource.type] || 'var(--text-secondary)';

                  return (
                    <a
                      key={i}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="resource-card"
                    >
                      <div className="resource-header">
                        <span className="resource-badge" style={{ color: typeColor, borderColor: typeColor }}>
                          <TypeIcon size={12} />
                          {resource.type}
                        </span>
                        <ExternalLink size={14} className="resource-external" />
                      </div>
                      <p className="resource-title">{resource.title}</p>
                    </a>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
