import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import LacakNotaPage from './pages/LacakNotaPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import TrackingDetailPage from './pages/TrackingDetailPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/lacak/:nota" element={<TrackingDetailPage />} />
          <Route path="/lacak" element={<LacakNotaPage />} />
          <Route path="/:nota" element={<LacakNotaPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
