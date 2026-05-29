import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import Layout from './components/Layout/Layout';
import LoginPage from './pages/Login/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ReviewCyclesPage from './pages/ReviewCycles/ReviewCyclesPage';
import ReviewCycleDetailPage from './pages/ReviewCycles/ReviewCycleDetailPage';
import AssessmentsPage from './pages/Assessments/AssessmentsPage';
import AssessmentFormPage from './pages/Assessments/AssessmentFormPage';
import CalibrationPage from './pages/Calibration/CalibrationPage';
import SuccessionPage from './pages/Succession/SuccessionPage';
import AdminPage from './pages/Admin/AdminPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useSelector((s: RootState) => s.auth.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const token = useSelector((s: RootState) => s.auth.token);

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/*"
        element={
          <PrivateRoute>
            <Layout>
              <Routes>
                <Route index element={<DashboardPage />} />
                <Route path="review-cycles" element={<ReviewCyclesPage />} />
                <Route path="review-cycles/:id" element={<ReviewCycleDetailPage />} />
                <Route path="assessments" element={<AssessmentsPage />} />
                <Route path="assessments/:id" element={<AssessmentFormPage />} />
                <Route path="calibration" element={<CalibrationPage />} />
                <Route path="succession" element={<SuccessionPage />} />
                <Route path="admin" element={<AdminPage />} />
              </Routes>
            </Layout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
