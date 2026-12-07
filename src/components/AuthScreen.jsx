import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
  Sparkles,
  UserCheck,
  Film,
  ShieldCheck,
  Eye,
  EyeOff,
  Clock
} from 'lucide-react';
import { apiUrl, setAuthToken, setStoredUser } from '../api';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!codeSent || otpSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [codeSent, otpSecondsLeft]);

  const formatCountdown = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} (${secs}s)`;
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setCode('');
    setCodeSent(false);
    setOtpSecondsLeft(0);
    setShowPassword(false);
    setError('');
    setNotice('');
  };

  const handleSendCode = async (purpose) => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = purpose === 'register' ? '/api/v1/auth/send-register-code' : '/api/v1/auth/forgot-password';
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || 'Could not send verification code.');
      setCodeSent(true);
      setOtpSecondsLeft(180);
      setNotice(data.message || '6-digit verification code sent to your email.');
    } catch (err) {
      setError(err.message || 'Could not send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'register' && !codeSent) {
      await handleSendCode('register');
      return;
    }
    if (mode === 'forgot' && !codeSent) {
      await handleSendCode('forgot');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'forgot') {
        const res = await fetch(apiUrl('/api/v1/auth/reset-password'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code, new_password: password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || 'Password reset failed.');
        setMode('login');
        setCode('');
        setCodeSent(false);
        setPassword('');
        setNotice(data.message || 'Password updated! Sign in with your new password.');
        return;
      }

      const endpoint = mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const body = mode === 'register'
        ? { email, name, password, code }
        : { email, password };

      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      setAuthToken(data.access_token);
      setStoredUser(data.user);
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message || 'Could not authenticate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-white">
        {/* Left SaaS Product Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white p-8 xl:p-10 flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="inline-flex items-center gap-3 bg-white/95 px-3.5 py-2 rounded-2xl shadow-md">
              <img
                src="/miway-logo.png"
                alt="MIWAY Logo"
                className="h-8 w-auto object-contain"
              />
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-white font-bold">
                1080p AI Studio
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl xl:text-3xl font-extrabold leading-tight tracking-tight">
                Turn Scripts, Prompts &amp; Textbooks into Studio-Quality AI Videos
              </h2>
              <p className="text-sm text-blue-100/90 leading-relaxed">
                Autonomous multi-agent screenwriting, LangGraph Vision-QA self-correction, presenter avatars, and synced 1080p production in one workspace.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-3">
                <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold">LangGraph Vision QA Pipeline</div>
                  <div className="text-[11px] text-blue-100/80">Auto-checks character framing and regenerates faulty scenes before rendering.</div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-3">
                <UserCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold">Presenter Avatars &amp; Voice Cloning</div>
                  <div className="text-[11px] text-blue-100/80">Choose 3D RBIQ presenters for Intro/Outro or pure story voiceover mode.</div>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/10 backdrop-blur-xs border border-white/10 rounded-xl p-3">
                <Film className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold">Isolated Private Workspaces</div>
                  <div className="text-[11px] text-blue-100/80">Every user gets private storyboards, rendered MP4 history, and email OTP security.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-blue-200/75 pt-6 border-t border-white/10 relative z-10">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Secured with JWT &amp; Email OTP
            </span>
            <span>MIWAY Video Application</span>
          </div>
        </div>

        {/* Right Authentication Form */}
        <div className="lg:col-span-6 p-6 sm:p-8 xl:p-10 flex flex-col justify-center space-y-5 bg-white">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/miway-logo.png"
                alt="MIWAY Logo"
                className="h-9 w-auto object-contain"
              />
              <span className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                SaaS Studio
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'register'
                  ? 'Create your workspace'
                  : 'Reset your password'}
            </h1>
            <p className="text-xs text-slate-600">
              {mode === 'login'
                ? 'Sign in to continue building your AI storyboards and 1080p videos.'
                : mode === 'register'
                  ? 'Verify your email with a 6-digit code to activate your account.'
                  : 'Enter your email to receive a 6-digit verification code.'}
            </p>
          </div>

          {mode !== 'forgot' ? (
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mode === 'login' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mode === 'register' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-700 cursor-pointer w-fit"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  disabled={codeSent}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 disabled:bg-slate-50"
                />
              </div>
            </div>

            {(mode !== 'forgot' || codeSent) && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 block">
                    {mode === 'forgot' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {(mode === 'register' || mode === 'forgot') && codeSent && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 block">6-Digit Verification Code</label>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSendCode(mode === 'register' ? 'register' : 'forgot')}
                    className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Resend Code
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div className={`flex items-center gap-1.5 text-[11px] font-semibold ${otpSecondsLeft > 0 ? 'text-blue-700' : 'text-red-600'}`}>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {otpSecondsLeft > 0
                      ? `Code valid for ${formatCountdown(otpSecondsLeft)}`
                      : 'Code expired — click Resend Code above.'}
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'login'
                  ? 'Sign In to Studio'
                  : mode === 'register'
                    ? (codeSent ? 'Verify Code & Create Account' : 'Send Verification Code')
                    : (codeSent ? 'Verify Code & Reset Password' : 'Send Reset Code')}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
