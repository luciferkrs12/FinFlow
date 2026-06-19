import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, 
  FileText, 
  Scan, 
  Wallet, 
  BarChart3, 
  History, 
  UserCircle, 
  Settings as SettingsIcon, 
  LogOut, 
  Search, 
  ChevronDown,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react';

// Pages
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import InvoiceGenerator from './pages/InvoiceGenerator';
import ScanInvoice from './pages/ScanInvoice';
import Expenses from './pages/Expenses';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

const SidebarItem = ({ icon: Icon, label, to, active }) => (
  <Link 
    to={to} 
    className={`sidebar-item ${active ? 'sidebar-item-active' : 'sidebar-item-inactive'}`}
  >
    <Icon size={20} />
    <span className="text-sm font-medium">{label}</span>
  </Link>
);

const ProtectedLayout = ({ children, isAuthenticated, user, onLogout }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const searchInputRef = useRef(null);
  const profileRef = useRef(null);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navGroups = [
    {
      title: 'INVOICES',
      items: [
        { icon: FileText, label: 'History', to: '/invoices' },
        { icon: FileText, label: 'Generator', to: '/generate' },
        { icon: Scan, label: 'Scan (AI)', to: '/scan' },
      ]
    },
    {
      title: 'MANAGEMENT',
      items: [
        { icon: Wallet, label: 'Expenses', to: '/expenses' },
      ]
    },
    {
      title: 'REPORTS',
      items: [
        { icon: BarChart3, label: 'Analytics', to: '/analytics' },
      ]
    },
    {
      title: 'SETTINGS',
      items: [
        { icon: UserCircle, label: 'Profile', to: '/profile' },
        { icon: SettingsIcon, label: 'Settings', to: '/settings' },
      ]
    }
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static`}>
        <div className="p-6 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">SI</div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-none">Smart Invoice</h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wider mt-1 uppercase">AI-Powered</p>
            </div>
          </Link>
        </div>
        
        <nav className="px-4 py-2 space-y-6 overflow-y-auto max-h-[calc(100vh-160px)]">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" to="/dashboard" active={location.pathname === '/dashboard'} />
          
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-4 text-[10px] font-bold text-slate-400 tracking-widest mb-2 uppercase">{group.title}</p>
              {group.items.map((item, i) => (
                <SidebarItem key={i} {...item} active={location.pathname === item.to} />
              ))}
            </div>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 pt-4 border-t border-slate-100 bg-white">
          <button 
            onClick={onLogout}
            className="sidebar-item sidebar-item-inactive w-full text-red-500 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={20} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
             <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search invoices, expenses..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(e.target.value.length > 0);
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-3 pl-6 border-l border-slate-200 group hover:opacity-80 transition-all"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-none">{user?.name || 'User'}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{user?.role || 'Standard'} Account</p>
                </div>
                <img 
                  src="https://ui-avatars.com/api/?name=User&background=4F46E5&color=fff" 
                  className="w-10 h-10 rounded-xl border border-slate-200 shadow-sm"
                  alt="Profile"
                />
                <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} />
              </button>

              {showProfileMenu && (
                <div className="absolute top-full right-0 mt-4 w-56 bg-white rounded-2xl border border-slate-200 shadow-2xl z-[100] overflow-hidden">
                  <div className="p-4 bg-slate-50/50 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900 truncate">{user?.email}</p>
                  </div>
                  <div className="p-2">
                    <Link to="/profile" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 p-3 hover:bg-indigo-50 rounded-xl text-xs font-bold text-slate-600">
                      <UserCircle size={18} /> My Profile
                    </Link>
                  </div>
                  <div className="p-2 border-t border-slate-100">
                    <button onClick={onLogout} className="flex items-center gap-3 p-3 w-full hover:bg-red-50 rounded-xl text-xs font-bold text-slate-600 hover:text-red-600">
                      <LogOut size={18} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-background">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanResult, setScanResult] = useState(null);
  const [tempPath, setTempPath] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await axios.get('/api/v1/auth/me', { withCredentials: true });
        setUser(response.data);
        setIsAuthenticated(true);
      } catch (err) {
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await axios.get('/api/v1/auth/logout', { withCredentials: true });
    } catch (err) {
      console.error('Logout error', err);
    }
    setIsAuthenticated(false);
    setUser(null);
    window.location.href = '/';
  };

  const handleScanned = (data, path) => {
    setScanResult(data);
    setTempPath(path);
  };

  const handleComplete = () => {
    setScanResult(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Auth onLogin={handleLogin} />
        } />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Dashboard />
          </ProtectedLayout>
        } />
        <Route path="/generate" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <InvoiceGenerator />
          </ProtectedLayout>
        } />
        <Route path="/scan" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <ScanInvoice 
              scanResult={scanResult} 
              tempPath={tempPath} 
              onScanned={handleScanned}
              onComplete={handleComplete}
              onCancel={() => setScanResult(null)}
            />
          </ProtectedLayout>
        } />
        <Route path="/invoices" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Invoices />
          </ProtectedLayout>
        } />
        <Route path="/expenses" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Expenses />
          </ProtectedLayout>
        } />
        <Route path="/analytics" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Analytics />
          </ProtectedLayout>
        } />
        <Route path="/profile" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Profile />
          </ProtectedLayout>
        } />
        <Route path="/settings" element={
          <ProtectedLayout isAuthenticated={isAuthenticated} user={user} onLogout={handleLogout}>
            <Settings />
          </ProtectedLayout>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
