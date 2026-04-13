// ============================================================
// RoadForge — New Roadmap Page (Goal Input Form)
// ============================================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Map, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';
import { generateRoadmap } from '../lib/api';
import { saveRoadmap } from '../lib/firestore';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import './NewRoadmap.css';

const TIMELINE_OPTIONS = [
  { value: '', label: 'Select timeline' },
  { value: '4', label: '4 weeks' },
  { value: '8', label: '8 weeks' },
  { value: '12', label: '12 weeks' },
  { value: '16', label: '16 weeks' },
  { value: '24', label: '6 months' },
];

const HOURS_OPTIONS = [
  { value: '', label: 'Select hours per week' },
  { value: '5', label: '5 hrs / week' },
  { value: '10', label: '10 hrs / week' },
  { value: '15', label: '15 hrs / week' },
  { value: '20', label: '20 hrs / week' },
  { value: '30', label: '30+ hrs / week' },
];

export default function NewRoadmap() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [goal, setGoal] = useState('');
  const [timeline, setTimeline] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isFormValid = goal.trim().length > 0 && timeline !== '' && hoursPerWeek !== '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || loading) return;

    setLoading(true);
    setError('');

    try {
      // Call Gemini API
      const roadmapData = await generateRoadmap({
        goal: goal.trim(),
        totalWeeks: parseInt(timeline),
        hoursPerWeek: parseInt(hoursPerWeek),
      });

      // Save to Firestore
      const roadmapId = await saveRoadmap(user.uid, {
        ...roadmapData,
        goal: goal.trim(),
        totalWeeksRequested: parseInt(timeline),
        hoursPerWeek: parseInt(hoursPerWeek),
      });

      toast.success('Roadmap forged successfully!');
      navigate(`/roadmap/${roadmapId}`);
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="new-roadmap-page">
        <div className="loading-fullscreen">
          <div className="loading-forge">
            <div className="forge-icon">
              <Sparkles size={40} className="forge-sparkle" />
            </div>
            <h2 className="forge-title">Forging your roadmap...</h2>
            <p className="forge-subtitle">AI is crafting your personalised learning path</p>
            <div className="forge-progress">
              <div className="forge-bar"></div>
            </div>
            <div className="forge-skeleton">
              <div className="skel-row skel-row-1"></div>
              <div className="skel-row skel-row-2"></div>
              <div className="skel-row skel-row-3"></div>
              <div className="skel-row skel-row-4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="new-roadmap-page">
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

      <main className="new-roadmap-content container">
        <div className="new-roadmap-form-wrapper">
          <div className="form-header">
            <h1>Create a New Roadmap</h1>
            <p className="new-roadmap-desc">
              Tell us what you want to learn and we'll forge your personalised path.
            </p>
          </div>

          <form className="goal-form" onSubmit={handleSubmit}>
            {/* Learning Goal */}
            <div className="form-group">
              <label htmlFor="goal-input" className="form-label">
                Learning Goal
              </label>
              <input
                id="goal-input"
                className="input"
                type="text"
                placeholder="e.g. Become a Java Full Stack Developer"
                maxLength={120}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
              <span className="char-count">{goal.length}/120</span>
            </div>

            {/* Timeline */}
            <div className="form-group">
              <label htmlFor="timeline-select" className="form-label">
                Timeline
              </label>
              <select
                id="timeline-select"
                className="select"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              >
                {TIMELINE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Hours per Week */}
            <div className="form-group">
              <label htmlFor="hours-select" className="form-label">
                Hours per Week
              </label>
              <select
                id="hours-select"
                className="select"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
              >
                {HOURS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Error */}
            {error && (
              <div className="form-error">
                <p>{error}</p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setError('')}>
                  Dismiss
                </button>
              </div>
            )}

            {/* Submit */}
            <button
              id="generate-btn"
              type="submit"
              className="btn btn-primary btn-generate"
              disabled={!isFormValid}
            >
              <Sparkles size={18} />
              Generate Roadmap
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
