import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DayflowLogo from './DayflowLogo';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  AlertTriangle,
  User,
  LogOut,
  Menu,
  X,
  Bot,
  ChevronDown,
  Bell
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
    <div className="min-h-screen bg-[#F6F8F7] text-[#17211F] flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#DCE5E1]">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-[#EAF5F2] border border-[#DCE5E1] rounded-lg text-[#0F5C4D]">
            <DayflowLogo className="w-5 h-5" size={20} />
          </div>
          <span className="font-bold text-[#17211F] text-base tracking-tight">DAYFLOW</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-[#66736F] hover:text-[#17211F] rounded-lg focus:outline-none"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop & Mobile Navigation Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-white border-r border-[#DCE5E1] flex flex-col shrink-0 min-h-screen z-20`}
      >
        {/* Brand Header */}
        <div className="p-5 hidden md:flex items-center space-x-3 border-b border-[#DCE5E1]/60">
          <div className="p-2 bg-[#0F5C4D] rounded-lg text-white shadow-xs">
            <DayflowLogo className="w-5 h-5 text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-[#17211F] text-base tracking-tight">DAYFLOW</h1>
            <p className="text-[10px] text-[#66736F] font-medium">HRMS Platform</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#66736F]">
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
                      ? 'bg-[#EAF5F2] text-[#0F5C4D]'
                      : 'text-[#66736F] hover:text-[#17211F] hover:bg-[#F6F8F7]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#0F5C4D] rounded-r-full" />
                    )}
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0F5C4D]' : 'text-[#66736F] group-hover:text-[#17211F]'}`} />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer Account Badge */}
        <div className="p-4 border-t border-[#DCE5E1]/60 bg-[#F6F8F7]/50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-[#EAF5F2] border border-[#DCE5E1] flex items-center justify-center font-bold text-xs text-[#0F5C4D] shrink-0">
              {fullName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#17211F] truncate">{fullName}</p>
              <span className="text-[10px] font-bold text-[#66736F] uppercase">{user?.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area with Header */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-[#DCE5E1] px-6 py-3.5 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-bold text-[#17211F] tracking-tight">{getPageTitle()}</h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification Icon */}
            <button className="p-2 rounded-lg text-[#66736F] hover:text-[#17211F] hover:bg-[#F6F8F7] relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#18A67A]" />
            </button>

            <div className="h-4 w-px bg-[#DCE5E1]" />

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2.5 p-1 rounded-lg hover:bg-[#F6F8F7] transition-all focus:outline-none"
              >
                <div className="w-8 h-8 rounded-full bg-[#0F5C4D] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {fullName.charAt(0)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#17211F] leading-none">{fullName}</p>
                  <p className="text-[10px] text-[#66736F] font-medium mt-0.5">{user?.role}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#66736F]" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#DCE5E1] rounded-xl shadow-lg py-1.5 text-xs z-30 animate-in fade-in duration-100">
                  <div className="px-4 py-2 border-b border-[#DCE5E1]/60">
                    <p className="font-semibold text-[#17211F] truncate">{fullName}</p>
                    <p className="text-[11px] text-[#66736F] truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-[#17211F] hover:bg-[#F6F8F7] font-medium flex items-center space-x-2"
                  >
                    <User className="w-3.5 h-3.5 text-[#66736F]" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => { setProfileDropdownOpen(false); handleLogout(); }}
                    className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 font-medium flex items-center space-x-2 border-t border-[#DCE5E1]/60"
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
