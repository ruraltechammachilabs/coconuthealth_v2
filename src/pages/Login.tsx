import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lock, Mail, AlertCircle, ShieldCheck, Sun, Moon } from 'lucide-react';

const CoconutIcon: React.FC<{ showSlash: boolean; glow: boolean }> = ({ showSlash, glow }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`h-5 w-5 transition-all duration-300 ${glow ? 'text-cyan-500 dark:text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'text-slate-400 dark:text-slate-500'}`}
  >
    {/* Coconut Shell (circle) */}
    <circle cx="12" cy="12" r="9" />
    
    {/* Three filled dots (coconut eyes) */}
    <circle cx="9" cy="10" r="1.5" fill="currentColor" />
    <circle cx="15" cy="10" r="1.5" fill="currentColor" />
    <circle cx="12" cy="15" r="1.5" fill="currentColor" />
    
    {/* Slash Line */}
    {showSlash && (
      <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" />
    )}
  </svg>
);

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('coco-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('coco-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Refs for animations
  const cardRef = useRef<HTMLDivElement>(null);
  const formItemsRef = useRef<HTMLFormElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);

  // Trigger GSAP entrance animations on load
  useEffect(() => {
    // Entrance animations
    const ctx = gsap.context(() => {
      // Fade in & slide up card
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 40, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }
      );

      // Stagger animate form inputs & headers
      if (formItemsRef.current) {
        const children = formItemsRef.current.children;
        gsap.fromTo(
          children,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out', delay: 0.3 }
        );
      }

      // Continuous float animation for background glowing blobs
      gsap.to(blob1Ref.current, {
        x: '+=60',
        y: '-=40',
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(blob2Ref.current, {
        x: '-=50',
        y: '+=70',
        duration: 12,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(blob3Ref.current, {
        x: '+=30',
        y: '+=30',
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    return () => ctx.revert();
  }, []);

  // Form field validation
  const validateForm = (): boolean => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Send credentials POST to the backend auth endpoint
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      // Extract and save bearer JWT tokens
      const { access_token, refresh_token } = response.data;
      if (access_token) {
        localStorage.setItem('access_token', access_token);
      }
      if (refresh_token) {
        localStorage.setItem('refresh_token', refresh_token);
      }

      // On 200 OK, update auth context state and navigate
      login();
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.response && err.response.status === 401) {
        setError('Invalid email or password');
      } else {
        setError('Connection failed. Please ensure backend is running.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-[#020617] overflow-hidden px-4 transition-colors duration-300">
      {/* Theme Toggle Button */}
      <div className="absolute top-6 right-6 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-650 dark:bg-slate-900/40 dark:hover:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400 rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center shadow-md"
          title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-500" />
          )}
        </button>
      </div>

      {/* Background Ambient Glow Blobs (GSAP Animated) */}
      <div
        ref={blob1Ref}
        className="glow-blob absolute w-[400px] h-[400px] bg-cyan-200/45 dark:bg-cyan-500/15 top-1/4 left-1/4"
      ></div>
      <div
        ref={blob2Ref}
        className="glow-blob absolute w-[500px] h-[500px] bg-sky-200/35 dark:bg-sky-500/10 bottom-1/4 right-1/4"
      ></div>
      <div
        ref={blob3Ref}
        className="glow-blob absolute w-[300px] h-[300px] bg-indigo-200/35 dark:bg-indigo-500/10 top-2/3 left-1/3"
      ></div>

      {/* Login Glassmorphism Box */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-md glass-panel p-8 md:p-10 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/30 overflow-hidden"
      >
        {/* Subtle top reflection bar */}
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/30 dark:via-cyan-400/40 to-transparent"></div>

        <form onSubmit={handleSubmit} ref={formItemsRef} className="space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center p-3 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-500/30 rounded-xl text-cyan-600 dark:text-cyan-400 mb-2 shadow-md">
              <ShieldCheck className="h-8 w-8 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-950 dark:from-slate-100 dark:via-white dark:to-slate-200 bg-clip-text text-transparent tracking-tight">
              Coconut Health Monitor
            </h1>
            <p className="text-cyan-600 dark:text-cyan-400/80 text-xs font-semibold uppercase tracking-widest">
              Secure Access Portal
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-3 bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded-lg text-sm animate-shake">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Email input field */}
          <div className="space-y-1.5">
            <label className="text-slate-700 dark:text-slate-200 text-xs font-semibold uppercase tracking-wider block">
              Operator Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@coconut.com"
                disabled={isSubmitting}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Password input field */}
          <div className="space-y-1.5">
            <label className="text-slate-700 dark:text-slate-200 text-xs font-semibold uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
                className="w-full pl-10 pr-10 py-3 rounded-xl glass-input text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center focus:outline-none"
              >
                <CoconutIcon showSlash={!showPassword} glow={showPassword} />
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="relative w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-650 hover:from-cyan-500 hover:to-sky-500 dark:from-cyan-500 dark:to-sky-500 dark:hover:from-cyan-400 dark:hover:to-sky-400 text-white dark:text-slate-950 font-bold uppercase text-xs tracking-wider transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40 flex justify-center items-center gap-2 overflow-hidden group"
          >
            {/* Glossy reflection sweep */}
            <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-30deg] -translate-x-full group-hover:animate-shine"></div>

            {isSubmitting ? (
              <>
                <div className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span>Logging in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>
        </form>
      </div>

      {/* Decorative ambient tech line grids */}
      <div className="absolute bottom-4 left-4 text-[10px] font-mono text-cyan-600/35 dark:text-cyan-500/30 select-none z-0">
        SYS_STATUS: VERIFYING_PORT_6001 // SECURE_SOCKETS
      </div>
      <div className="absolute top-4 right-20 text-[10px] font-mono text-cyan-600/35 dark:text-cyan-500/30 select-none z-0">
        LAT_COCONUT: 9.3827° N // LON: 76.6605° E
      </div>
    </div>
  );
};

export default Login;
