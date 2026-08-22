import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  AlertTriangle,
  User,
  LogOut,
  Sparkles,
  Menu,
  X,
  Bot,
  ChevronDown,
  Bell,
  Search
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, isHR, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const hrLinks = [
    { to: '/command-center', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employees', label: 'Employees', icon: Users },
    { to: '/attendance', label: 'Attendance', icon: Clock },
    { to: '/leave-requests', label: 'Leave Requests', icon: CalendarDays },
    { to: '/anomalies', label: 'Anomalies', icon: AlertTriangle },
    { to: '/ai-assistant', label: 'AI Assistant', icon: Bot }
  ];

  const employeeLinks = [
    { to: '/profile', label: 'My Profile', icon: User },
    { to: '/my-attendance', label: 'My Attendance', icon: Clock },
    { to: '/my-leaves', label: 'My Leaves', icon: CalendarDays },
    { to: '/ai-assistant', label: 'AI Assistant', icon: Bot }
  ];

  const navLinks = isHR ? hrLinks : employeeLinks;

  const emp = user?.employee;
  const fullName = emp ? `${emp.firstName} ${emp.lastName}` : user?.email || 'User';

  // Get Page Title from Location
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('command-center')) return 'Dashboard';
    if (path.includes('employees')) return 'Employees';
    if (path.includes('attendance') && !path.includes('my-attendance')) return 'Workforce Attendance';
    if (path.includes('my-attendance')) return 'My Attendance';
    if (path.includes('leave-requests')) return 'Leave Requests';
    if (path.includes('my-leaves')) return 'My Leave Requests';
    if (path.includes('anomalies')) return 'Attendance Anomalies';
    if (path.includes('ai-assistant')) return 'AI HR Assistant';
    if (path.includes('profile')) return 'My Profile';
    return 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-gray-900 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-gray-900 text-base tracking-tight">Dayflow HRMS</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-gray-500 hover:text-gray-900 rounded-lg focus:outline-none"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop & Mobile Navigation Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 min-h-screen z-20`}
      >
        {/* Brand Header */}
        <div className="p-5 hidden md:flex items-center space-x-3 border-b border-gray-100">
          <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-base tracking-tight">Dayflow</h1>
            <p className="text-[11px] text-gray-500 font-medium">Enterprise HR Platform</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
            {isHR ? 'HR Operations' : 'Self Service'}
          </div>
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-r-full" />
                    )}
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Account Badge */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center font-bold text-xs text-indigo-700 shrink-0">
              {fullName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-900 truncate">{fullName}</p>
              <span className="text-[10px] font-bold text-gray-500 uppercase">{user?.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area with Header */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">{getPageTitle()}</h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Icon */}
            <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600" />
            </button>

            <div className="h-4 w-px bg-gray-200" />

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2.5 p-1 rounded-lg hover:bg-gray-50 transition-all focus:outline-none"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {fullName.charAt(0)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-gray-900 leading-none">{fullName}</p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">{user?.role}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 text-xs z-30 animate-in fade-in duration-100">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-semibold text-gray-900 truncate">{fullName}</p>
                    <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); navigate(isHR ? '/command-center' : '/profile'); }}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 font-medium flex items-center space-x-2"
                  >
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); handleLogout(); }}
                    className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 font-medium flex items-center space-x-2 border-t border-gray-100"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
