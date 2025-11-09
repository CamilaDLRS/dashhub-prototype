import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { GroupsPage } from '../pages/GroupsPage';
import { DashboardsPage } from '../pages/DashboardsPage';
import { DashboardFormPage } from '../pages/DashboardFormPage';
import { RedirectPage } from '../pages/RedirectPage';
import { useAuth } from '../state/AuthContext';

// Protected route wrapper (mock auth)
const Private: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export const Router: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Private><GroupsPage /></Private>} />
      <Route path="/grupos" element={<Private><GroupsPage /></Private>} />
      <Route path="/grupos/:groupId/painéis" element={<Private><DashboardsPage /></Private>} />
      <Route path="/grupos/:groupId/painéis/novo" element={<Private><DashboardFormPage mode="create" /></Private>} />
      <Route path="/grupos/:groupId/painéis/:dashboardId/editar" element={<Private><DashboardFormPage mode="edit" /></Private>} />
      <Route path="/dashboards/:groupSlug/:dashboardSlug" element={<RedirectPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
