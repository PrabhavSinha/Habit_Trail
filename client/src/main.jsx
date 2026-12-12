import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/login" element={<AuthPage />} />
    <Route path="/register" element={<Navigate to="/login" replace />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></BrowserRouter></AuthProvider></React.StrictMode>,
);
