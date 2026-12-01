import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, HeartHandshake, Lock, Mail, Sparkles } from 'lucide-react';
import SweetyLogo from '../components/SweetyLogo';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@sweety.app');
    setPassword('Sweety@123');
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-pink-100 bg-white/95 shadow-soft lg:grid-cols-2">
        {/* Left brand panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-pink-50 via-sweety-blush to-lavender-100/90 p-10 lg:flex">
          <SweetyLogo size={46} />

          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-bold text-lavender-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-pink-500" />
              Personal Glucose Care Platform
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-sweety-navy">
              Gentle daily tracking built for peace of mind.
            </h1>
            <p className="text-sm leading-relaxed text-sweety-slate">
              Log morning fasting and post-meal glucose readings, spot gentle trends across weeks, and keep daily summaries ready for every checkup.
            </p>
          </div>

          <div className="rounded-2xl border border-pink-200/60 bg-white/80 p-4 backdrop-blur-xs">
            <div className="flex items-center gap-2.5 text-xs font-bold text-sweety-navy">
              <HeartHandshake className="h-4 w-4 text-pink-500" />
              Try the seeded Demo Account
            </div>
            <p className="mt-1 text-xs text-sweety-muted">
              Email: <span className="font-semibold text-sweety-navy">demo@sweety.app</span> · Password:{' '}
              <span className="font-semibold text-sweety-navy">Sweety@123</span>
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-6 lg:hidden">
            <SweetyLogo size={40} />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-sweety-navy">Welcome back</h2>
            <p className="mt-1 text-sm text-sweety-muted">
              Sign in to view your glucose logs and reports.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
              >
                <Mail className="h-3.5 w-3.5 text-lavender-500" />
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="sweety-input"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
              >
                <Lock className="h-3.5 w-3.5 text-lavender-500" />
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="sweety-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="sweety-btn-primary w-full py-3"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={fillDemoCredentials}
            className="sweety-btn-secondary mt-3 w-full"
          >
            Fill Demo Account Credentials
          </button>

          <p className="mt-6 text-center text-sm text-sweety-muted">
            New to Sweety?{' '}
            <Link to="/register" className="font-bold text-lavender-700 hover:underline">
              Create your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
