import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import SweetyLogo from '../components/SweetyLogo';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const nextErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters long.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError(Object.values(nextErrors)[0]);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/dashboard');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) setFieldErrors(apiErrors);
      setError(err.response?.data?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-pink-100 bg-white/95 shadow-soft lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-lavender-100/80 via-sweety-blush to-pink-100/70 p-10 lg:flex">
          <SweetyLogo size={46} />

          <div className="space-y-4">
            <h1 className="text-3xl font-extrabold leading-tight text-sweety-navy">
              Start caring for your numbers with clarity.
            </h1>
            <p className="text-sm leading-relaxed text-sweety-slate">
              Create your private Sweety workspace to track daily fasting and meal-time glucose levels, compare month-to-date averages, and visualize long-term progress.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-lavender-200/70 bg-white/80 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-lavender-600" />
            <div>
              <p className="text-xs font-bold text-sweety-navy">Private &amp; User-Isolated</p>
              <p className="mt-0.5 text-xs text-sweety-muted">
                Your readings and reports are strictly private to your account.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-6 lg:hidden">
            <SweetyLogo size={40} />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-sweety-navy">Create your account</h2>
            <p className="mt-1 text-sm text-sweety-muted">
              A little care, one reading at a time.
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
                htmlFor="register-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
              >
                <User className="h-3.5 w-3.5 text-lavender-500" />
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`sweety-input ${fieldErrors.name ? 'border-rose-400' : ''}`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
              >
                <Mail className="h-3.5 w-3.5 text-lavender-500" />
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`sweety-input ${fieldErrors.email ? 'border-rose-400' : ''}`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sweety-slate"
              >
                <Lock className="h-3.5 w-3.5 text-lavender-500" />
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`sweety-input ${fieldErrors.password ? 'border-rose-400' : ''}`}
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="sweety-btn-primary w-full py-3"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-sweety-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-lavender-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
