import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { DownloadPage } from './pages/DownloadPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <nav style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '15px 20px' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>Local Teleport</span>
            <div style={{ display: 'flex', gap: '20px' }}>
              <Link to="/" style={{ textDecoration: 'none', color: '#374151' }}>下载页</Link>
              <Link to="/admin" style={{ textDecoration: 'none', color: '#374151' }}>管理页</Link>
            </div>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<DownloadPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
