// ============================================================
// RoadForge — App Router
// ============================================================

import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import NewRoadmap from './pages/NewRoadmap';
import GanttView from './pages/GanttView';
import PublicView from './pages/PublicView';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/r/:id" element={<PublicView />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new"
        element={
          <ProtectedRoute>
            <NewRoadmap />
          </ProtectedRoute>
        }
      />
      <Route
        path="/roadmap/:id"
        element={
          <ProtectedRoute>
            <GanttView />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
