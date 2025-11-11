import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Router } from './router/Router';
import { AuthProvider } from './state/AuthContext';
import { DataProvider } from './state/DataContext';
import { ConfirmProvider } from './components/ConfirmDialog';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <ConfirmProvider>
            <Router />
          </ConfirmProvider>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};
