// ============================================================
// RoadForge — Regenerate Confirmation Modal
// ============================================================

import { AlertTriangle } from 'lucide-react';
import './RegenModal.css';

export default function RegenModal({ onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon">
          <AlertTriangle size={28} />
        </div>
        <h3>Regenerate Roadmap?</h3>
        <p>
          This will replace your current roadmap with a new AI-generated one.
          Your goal and settings stay the same.
        </p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onConfirm}>
            Regenerate
          </button>
        </div>
      </div>
    </div>
  );
}
