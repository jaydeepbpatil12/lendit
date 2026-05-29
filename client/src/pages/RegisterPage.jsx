import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Phone, Mail, Lock, BookOpen, Eye, EyeOff, ArrowRight, Loader2, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Chemical Engineering',
  'Biotechnology',
  'Business Administration (MBA)',
  'Commerce (B.Com)',
  'Arts & Humanities',
  'Science (B.Sc)',
  'Law',
  'Architecture',
  'Other',
];

const InputField = ({ icon: Icon, label, id, error, ...props }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-sm font-medium text-slate-300">
      {label}
    </label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
        <Icon size={17} />
      </span>
      <input
        id={id}
        className={`w-full bg-white/5 border ${
          error ? 'border-red-500/70' : 'border-white/10'
        } rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500
        focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-500/60
        transition-all duration-200`}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', department: '', university: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!/^[0-9]{10}$/.test(form.phone)) errs.phone = 'Enter a valid 10-digit number';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.university.trim()) errs.university = 'University name is required';
    if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (!form.department) errs.department = 'Please select your department';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/home');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      {/* Background glow blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-accent-600/20 blur-3xl" />
      </div>

      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-display font-bold text-2xl gradient-text mb-6">
            LendIt
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-slate-400 text-sm">Join your campus marketplace today</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-2xl">
          {apiError && (
            <div className="mb-5 flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <InputField
              icon={User} label="Full Name" id="name" name="name"
              type="text" placeholder="Jaydip Patel"
              value={form.name} onChange={handleChange}
              error={errors.name} autoFocus
            />

            <InputField
              icon={Phone} label="Phone Number" id="phone" name="phone"
              type="tel" placeholder="9876543210"
              value={form.phone} onChange={handleChange}
              error={errors.phone} maxLength={10}
            />

            <InputField
              icon={Mail} label="College Email" id="email" name="email"
              type="email" placeholder="you@college.edu"
              value={form.email} onChange={handleChange}
              error={errors.email}
            />

            <InputField
              icon={GraduationCap} label="University Name" id="university" name="university"
              type="text" placeholder="e.g. Stanford University"
              value={form.university} onChange={handleChange}
              error={errors.university}
            />

            {/* Department dropdown */}
            <div className="space-y-1.5">
              <label htmlFor="department" className="block text-sm font-medium text-slate-300">
                Department
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <BookOpen size={17} />
                </span>
                <select
                  id="department" name="department"
                  value={form.department} onChange={handleChange}
                  className={`w-full bg-white/5 border ${
                    errors.department ? 'border-red-500/70' : 'border-white/10'
                  } rounded-xl pl-10 pr-4 py-3 text-sm text-white
                  focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-500/60
                  transition-all duration-200 appearance-none cursor-pointer`}
                >
                  <option value="" className="bg-surface-900 text-slate-400">Select your department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d} className="bg-surface-900 text-white">{d}</option>
                  ))}
                </select>
              </div>
              {errors.department && <p className="text-xs text-red-400">{errors.department}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={17} />
                </span>
                <input
                  id="password" name="password" type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={form.password} onChange={handleChange}
                  className={`w-full bg-white/5 border ${
                    errors.password ? 'border-red-500/70' : 'border-white/10'
                  } rounded-xl pl-10 pr-12 py-3 text-sm text-white placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-500/60
                  transition-all duration-200`}
                />
                <button
                  type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400">{errors.password}</p>}
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full gradient-brand text-white font-semibold py-3 rounded-xl
              flex items-center justify-center gap-2 mt-2
              hover:opacity-90 active:scale-[0.98] transition-all duration-200
              disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Creating account…</>
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
