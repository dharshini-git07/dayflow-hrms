import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DayflowLogo from '../components/common/DayflowLogo';
import { AlertCircle, Lock, Mail } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Login Form
  const [loginForm, setLoginForm] = useState({
    email: 'hr@dayflow.com',
    password: 'HRPassword123!'
  });

  // Register Form
  const [regForm, setRegForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    employeeCode: '',
    department: 'Engineering',
    designation: 'Software Engineer'
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await login(loginForm.email, loginForm.password);
      if (user.role === 'HR') {
        navigate('/command-center');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await register(regForm);
      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col items-center justify-center p-4 font-sans text-[#17211F]">
      
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center mb-8 space-y-2.5">
        <div className="p-3 bg-[#0F5C4D] rounded-xl text-white shadow-xs">
          <DayflowLogo className="w-7 h-7 text-white" size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#17211F] tracking-tight">DAYFLOW</h1>
          <p className="text-xs text-[#66736F] font-medium mt-0.5">Intelligent HR Operations Platform</p>
        </div>
      </div>

      {/* Card Container */}
      <div className="w-full max-w-md bg-white border border-[#DCE5E1] rounded-xl shadow-xs overflow-hidden">
        
        {/* Tab Toggle */}
        <div className="flex border-b border-[#DCE5E1] bg-[#F6F8F7]/50">
          <button
            onClick={() => { setIsRegister(false); setError(null); }}
            className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 ${
              !isRegister
                ? 'border-[#0F5C4D] text-[#0F5C4D] bg-white'
                : 'border-transparent text-[#66736F] hover:text-[#17211F]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsRegister(true); setError(null); }}
            className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 ${
              isRegister
                ? 'border-[#0F5C4D] text-[#0F5C4D] bg-white'
                : 'border-transparent text-[#66736F] hover:text-[#17211F]'
            }`}
          >
            Employee Registration
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!isRegister ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#17211F] mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#66736F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    required
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] placeholder-[#66736F] focus:outline-none focus:border-[#0F5C4D] focus:ring-1 focus:ring-[#0F5C4D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#17211F] mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#66736F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    required
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] placeholder-[#66736F] focus:outline-none focus:border-[#0F5C4D] focus:ring-1 focus:ring-[#0F5C4D]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white font-semibold text-xs shadow-xs transition-all disabled:opacity-50"
                >
                  {loading ? 'Authenticating...' : 'Sign In to Account'}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-[#F6F8F7] border border-[#DCE5E1] text-[11px] text-[#66736F] space-y-1">
                <p className="font-semibold text-[#17211F]">Default HR Credentials (Demo):</p>
                <p>Email: <strong className="text-[#17211F]">hr@dayflow.com</strong></p>
                <p>Password: <strong className="text-[#17211F]">HRPassword123!</strong></p>
              </div>
            </form>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#17211F] mb-1">First Name</label>
                  <input
                    type="text"
                    value={regForm.firstName}
                    onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                    required
                    placeholder="John"
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#17211F] mb-1">Last Name</label>
                  <input
                    type="text"
                    value={regForm.lastName}
                    onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                    required
                    placeholder="Doe"
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#17211F] mb-1">Work Email</label>
                <input
                  type="email"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                  placeholder="john.doe@dayflow.com"
                  className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#17211F] mb-1">Password</label>
                <input
                  type="password"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  required
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#17211F] mb-1">Department</label>
                  <input
                    type="text"
                    value={regForm.department}
                    onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#17211F] mb-1">Designation</label>
                  <input
                    type="text"
                    value={regForm.designation}
                    onChange={(e) => setRegForm({ ...regForm, designation: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#DCE5E1] rounded-lg text-[#17211F] focus:outline-none focus:border-[#0F5C4D]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#0F5C4D] hover:bg-[#0A4338] text-white font-semibold text-xs shadow-xs transition-all disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Register Employee Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
