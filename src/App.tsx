import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { DownloadPage } from './pages/DownloadPage';
import './styles.css';

function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Local Teleport</span>
      <div className="navbar-links">
        <Link to="/" className="navbar-link">下载页</Link>
        <Link to="/admin" className="navbar-link">管理页</Link>
      </div>
    </nav>
  );
}

function AppContent() {
  const location = useLocation();

  return (
    <>
      {/* 只在管理页显示导航栏 */}
      {location.pathname === '/admin' && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<DownloadPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <AppContent />
      </div>
    </BrowserRouter>
  );
}

export default App;
