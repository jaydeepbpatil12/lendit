import { useState, useRef, useEffect } from 'react';
import { Camera, Pencil, Save, X, Loader2, TrendingDown, TrendingUp, ShoppingCart, RefreshCw, PackageOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

/* ── Spend / Earnings tab panel ──────────────────────────────────── */
function FinanceTab({ activeTab, setActiveTab }) {
  const [summary, setSummary]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/transactions/summary');
        setSummary(data);
      } catch (err) {
        setError('Could not load financial data.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const spendData = summary?.spend;
  const earnData  = summary?.earnings;

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Tab switcher */}
      <div
        className="flex rounded-2xl p-1 mb-6"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {[
          { id: 'spend',    label: 'My Spend',    icon: TrendingDown },
          { id: 'earnings', label: 'My Earnings',  icon: TrendingUp   },
        ].map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: active ? 'linear-gradient(135deg,#0ea5e9,#8b5cf6)' : 'transparent',
                color:      active ? '#fff' : 'rgba(148,163,184,1)',
                boxShadow:  active ? '0 4px 14px rgba(14,165,233,0.25)' : 'none',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="text-brand-400 animate-spin" />
        </div>
      )}
      {error && !loading && (
        <div className="text-center py-10 text-red-400 text-sm">{error}</div>
      )}

      {/* ── MY SPEND ── */}
      {!loading && !error && activeTab === 'spend' && spendData && (
        <div className="space-y-4">
          {/* Total card */}
          <div
            className="rounded-2xl p-5 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg,rgba(14,165,233,0.15),rgba(139,92,246,0.10))',
              border: '1px solid rgba(14,165,233,0.2)',
            }}
          >
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full opacity-10"
              style={{ background: 'radial-gradient(circle,#0ea5e9,transparent)' }} />
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Total Spent</p>
            <p className="text-3xl font-extrabold text-white font-display">{fmt(spendData.total)}</p>
            <p className="text-xs text-slate-400 mt-1">{spendData.count} transaction{spendData.count !== 1 ? 's' : ''}</p>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl p-4"
              style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <ShoppingCart size={13} className="text-emerald-400" />
                <span className="text-[11px] text-emerald-400 font-medium uppercase tracking-widest">Buying</span>
              </div>
              <p className="text-xl font-bold text-white">{fmt(spendData.buying)}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Items purchased</p>
            </div>
            <div
              className="rounded-xl p-4"
              style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <RefreshCw size={13} className="text-brand-400" />
                <span className="text-[11px] text-brand-400 font-medium uppercase tracking-widest">Renting</span>
              </div>
              <p className="text-xl font-bold text-white">{fmt(spendData.renting)}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Items rented</p>
            </div>
          </div>

          {/* Recent spend */}
          <RecentList txns={spendData.recent} role="buyer" emptyMsg="No purchases yet." />
        </div>
      )}

      {/* ── MY EARNINGS ── */}
      {!loading && !error && activeTab === 'earnings' && earnData && (
        <div className="space-y-4">
          {/* Total card */}
          <div
            className="rounded-2xl p-5 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg,rgba(139,92,246,0.15),rgba(14,165,233,0.10))',
              border: '1px solid rgba(139,92,246,0.25)',
            }}
          >
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full opacity-10"
              style={{ background: 'radial-gradient(circle,#8b5cf6,transparent)' }} />
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Total Earned</p>
            <p className="text-3xl font-extrabold text-white font-display">{fmt(earnData.total)}</p>
            <p className="text-xs text-slate-400 mt-1">{earnData.count} transaction{earnData.count !== 1 ? 's' : ''}</p>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl p-4"
              style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp size={13} className="text-emerald-400" />
                <span className="text-[11px] text-emerald-400 font-medium uppercase tracking-widest">From Sales</span>
              </div>
              <p className="text-xl font-bold text-white">{fmt(earnData.fromSale)}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Items sold</p>
            </div>
            <div
              className="rounded-xl p-4"
              style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <RefreshCw size={13} className="text-accent-400" />
                <span className="text-[11px] text-accent-400 font-medium uppercase tracking-widest">From Rent</span>
              </div>
              <p className="text-xl font-bold text-white">{fmt(earnData.fromRent)}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Items rented out</p>
            </div>
          </div>

          {/* Recent earnings */}
          <RecentList txns={earnData.recent} role="seller" emptyMsg="No earnings yet. Start listing your items!" />
        </div>
      )}
    </div>
  );
}

/* ── Recent transaction mini-list ──────────────────────────────────── */
function RecentList({ txns, role, emptyMsg }) {
  if (!txns || txns.length === 0) {
    return (
      <div
        className="rounded-xl py-8 flex flex-col items-center gap-2"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <PackageOpen size={28} className="text-slate-600" />
        <p className="text-slate-500 text-xs">{emptyMsg}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.07)' }}
    >
      <p className="text-[10px] text-slate-500 uppercase tracking-widest px-4 py-2.5"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        Recent Transactions
      </p>
      {txns.map((t, i) => {
        const img = t.item?.images?.[0] || t.item?.imageUrl;
        const typeColor = t.type === 'bought' ? 'text-emerald-400' : 'text-brand-400';
        const typeLabel = t.type === 'bought' ? 'Sold' : 'Rented';
        return (
          <div
            key={t._id}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]"
            style={{ borderTop: i > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
          >
            {img ? (
              <img src={img} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                <PackageOpen size={14} className="text-slate-600" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{t.item?.title || 'Deleted item'}</p>
              <span className={`text-[10px] font-semibold ${typeColor}`}>{typeLabel}</span>
            </div>
            <span className="text-sm font-bold text-white shrink-0">₹{Number(t.price || 0).toLocaleString('en-IN')}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ── Main Profile Page ─────────────────────────────────────────────── */
export default function ProfilePage() {
  const { user: authUser, login } = useAuth();
  const [user, setUser]         = useState(authUser);
  const [editing, setEditing]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [form, setForm]         = useState({
    name:       authUser.name,
    phone:      authUser.phone,
    department: authUser.department,
    university: authUser.university || '',
  });
  const [avatar, setAvatar]       = useState(authUser.avatar || '');
  const [error,  setError]        = useState('');
  const [finTab, setFinTab]       = useState('spend');
  const fileRef = useRef(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put('/users/profile', { ...form, avatar });
      const updated = { ...data };
      setUser(updated);
      login({ ...updated, token: localStorage.getItem('lendit_token') });
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setAvatar(user.avatar || '');
    setForm({ name: user.name, phone: user.phone, department: user.department, university: user.university || '' });
  };

  const FIELDS = [
    { key: 'name',       label: 'Full Name', type: 'text' },
    { key: 'phone',      label: 'Phone',     type: 'tel'  },
    { key: 'department', label: 'Department',type: 'text' },
    { key: 'university', label: 'University',type: 'text' },
  ];

  return (
    <div className="flex-1 flex flex-col">
      {/* Banner */}
      <div className="relative border-b border-white/5 px-6 py-10 overflow-hidden text-center">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/3 w-72 h-72 rounded-full bg-accent-600/10 blur-3xl" />
          <div className="absolute -top-24 right-1/3 w-72 h-72 rounded-full bg-brand-600/10 blur-3xl" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">My Profile</h1>
        <p className="text-slate-400 text-sm">Manage your account information</p>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-lg space-y-8">

          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="relative group cursor-pointer"
              onClick={() => editing && fileRef.current?.click()}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="Profile"
                  className="w-28 h-28 rounded-full object-cover border-2 border-brand-500/50 shadow-xl shadow-brand-500/20"
                />
              ) : (
                <div className="w-28 h-28 rounded-full gradient-brand flex items-center justify-center text-4xl font-bold text-white shadow-xl">
                  {user.name?.[0]?.toUpperCase()}
                </div>
              )}
              {editing && (
                <div className="absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera size={22} className="text-white" />
                  <span className="text-white text-[10px] font-medium">Change</span>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            {!editing && (
              <>
                <p className="text-white font-semibold text-xl">{user.name}</p>
                <p className="text-slate-400 text-sm">{user.email}</p>
              </>
            )}
            {editing && (
              <p className="text-xs text-slate-500">Click your photo to upload a new one</p>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" /> {error}
            </div>
          )}

          {/* Info card */}
          <div className="glass rounded-2xl p-6 space-y-5">
            {FIELDS.map(({ key, label, type }) => (
              <div key={key} className="space-y-1.5">
                <label className="block text-xs text-slate-400 uppercase tracking-widest font-medium">{label}</label>
                {editing ? (
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white
                    focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:border-brand-500/60 transition-all"
                  />
                ) : (
                  <p className="text-white text-sm font-medium">
                    {user[key] || <span className="text-slate-500 italic">Not set</span>}
                  </p>
                )}
              </div>
            ))}

            {/* Read-only email */}
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400 uppercase tracking-widest font-medium">Email</label>
              <p className="text-slate-400 text-sm">{user.email}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            {editing ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 gradient-brand text-white font-semibold py-3 rounded-xl
                  flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-60"
                >
                  {saving
                    ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
                    : <><Save size={16} /> Save Changes</>}
                </button>
                <button
                  onClick={cancelEdit}
                  className="px-5 py-3 rounded-xl glass text-slate-300 hover:text-white border border-white/10 hover:border-white/20 transition-all"
                >
                  <X size={16} />
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex-1 glass text-slate-300 font-semibold py-3 rounded-xl
                flex items-center justify-center gap-2 hover:text-white hover:border-brand-500/40 transition-all"
              >
                <Pencil size={16} /> Edit Profile
              </button>
            )}
          </div>

          {/* ── Divider ── */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[11px] text-slate-500 uppercase tracking-widest">Financials</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>

          {/* ── Finance Tabs ── */}
          <FinanceTab activeTab={finTab} setActiveTab={setFinTab} />

        </div>
      </div>
    </div>
  );
}
