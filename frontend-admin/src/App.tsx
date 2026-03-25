import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { auth } from './api';
import Dashboard from './pages/Dashboard';
import ProductsPage from './pages/Products';
import OrdersPage from './pages/Orders';
import InventoryPage from './pages/Inventory';
import './index.css';

function Sidebar() {
  const location = useLocation();
  const links = [
    { path: '/', icon: '📊', label: 'แดชบอร์ด' },
    { path: '/products', icon: '📦', label: 'จัดการสินค้า' },
    { path: '/orders', icon: '📋', label: 'คำสั่งซื้อ' },
    { path: '/inventory', icon: '🏪', label: 'สต็อกสินค้า' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="icon">S</div>
        <div>
          <div className="font-bold text-white text-sm">Stationery Admin</div>
          <div className="text-xs text-muted">Management Panel</div>
        </div>
      </div>
      <nav>
        {links.map((link) => (
          <Link key={link.path} to={link.path} className={location.pathname === link.path ? 'active' : ''}>
            <span className="icon">{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button onClick={() => { localStorage.removeItem('admin_token'); window.location.reload(); }}>
          🚪 ออกจากระบบ
        </button>
      </div>
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('admin@stationery.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await auth.login({ email, password });
      if (!['ADMIN', 'MANAGER', 'STAFF'].includes(data.user.role)) {
        throw new Error('Access denied. Admin role required.');
      }
      localStorage.setItem('admin_token', data.accessToken);
      onLogin();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card animate-fade-in">
        <div className="text-center mb-8">
          <div className="login-logo"><span>S</span></div>
          <h1 className="text-xl font-bold text-white">Admin Login</h1>
          <p className="text-xs text-muted mt-1">Stationery Management Panel</p>
        </div>
        {error && <div style={{marginBottom:16, padding:12, background:'rgba(239,68,68,0.1)', color:'var(--danger)', fontSize:12, borderRadius:12}}>{error}</div>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="input" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="input" />
          <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{opacity: loading ? 0.5 : 1}}>
            {loading ? '⏳...' : 'เข้าสู่ระบบ'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('admin_token'));

  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />;

  return (
    <BrowserRouter>
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
