import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminPage from './pages/AdminPage';
import CategoryAdminPage from './pages/CategoryAdminPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AdminPage />} />
        <Route path="/admin/:category" element={<CategoryAdminPage />} />
      </Routes>
    </Router>
  );
}
