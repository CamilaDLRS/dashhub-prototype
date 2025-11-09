import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Router } from './router/Router';
import { AuthProvider } from './state/AuthContext';
import { DataProvider } from './state/DataContext';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Router />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};
