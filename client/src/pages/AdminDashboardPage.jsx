import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Package, ArrowLeftRight, Users, Flag,
  TrendingUp, ShieldOff, ShieldCheck, LogOut, RefreshCw,
  IndianRupee, ShoppingCart, BookOpen, Clock, CheckCircle2,
  XCircle, Eye, ChevronDown, ChevronUp, Search, AlertTriangle,
  BarChart3, Mail, Phone, GraduationCap, Calendar, Building2,
  PackageOpen, Loader2, Ban,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

/* ── helpers ─────────────────────────────────────────────────── */
const fmt   = (n)  => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const date  = (d)  => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const ago   = (d)  => {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30)  return `${days}d ago`;
  return date(d);
};

/* ── tiny sub-components ─────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, sub, color = 'brand' }) => (
  <div className={`glass rounded-2xl p-5 flex flex-col gap-3 border border-white/8 hover:border-${color}-500/30 transition-all`}>
    <div className={`w-10 h-10 rounded-xl bg-${color}-500/15 flex items-center justify-center`}>
      <Icon size={20} className={`text-${color}-400`} />
    </div>
    <div>
      <p className="text-2xl font-extrabold text-white">{value}</p>
      <p className="text-slate-400 text-xs mt-0.5">{label}</p>
      {sub && <p className="text-slate-500 text-[10px] mt-1">{sub}</p>}
    </div>
  </div>
);

const Badge = ({ label, color }) => {
  const colors = {
    pending:   'bg-amber-500/15 text-amber-400 border-amber-500/25',
    active:    'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    completed: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
    returned:  'bg-slate-500/15 text-slate-400 border-slate-500/25',
    rejected:  'bg-red-500/15 text-red-400 border-red-500/25',
    sale:      'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    rent:      'bg-brand-500/15 text-brand-400 border-brand-500/25',
    both:      'bg-purple-500/15 text-purple-400 border-purple-500/25',
    bought:    'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    borrowed:  'bg-brand-500/15 text-brand-400 border-brand-500/25',
    blocked:   'bg-red-500/15 text-red-400 border-red-500/25',
    active_u:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  };
  return (
    <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full capitalize ${colors[color] || colors.active}`}>
      {label}
    </span>
  );
};

const SectionHeader = ({ title, sub, icon: Icon, count }) => (
  <div className="mb-6 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-brand-500/15 flex items-center justify-center">
        <Icon size={18} className="text-brand-400" />
      </div>
      <div>
        <h2 className="text-white font-bold text-lg">{title}</h2>
        {sub && <p className="text-slate-500 text-xs">{sub}</p>}
      </div>
    </div>
    {count !== undefined && (
      <span className="text-xs font-bold text-slate-400 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
        {count} total
      </span>
    )}
  </div>
);

const EmptyState = ({ label }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
      <PackageOpen size={28} className="text-slate-600" />
    </div>
    <p className="text-slate-400 text-sm">{label}</p>
  </div>
);

const FilterBar = ({ options, active, onChange }) => (
  <div className="flex items-center gap-2 flex-wrap mb-4">
    {options.map(o => (
      <button
        key={o.value}
        onClick={() => onChange(o.value)}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          active === o.value
            ? 'gradient-brand text-white'
            : 'bg-white/5 text-slate-400 border border-white/8 hover:bg-white/10 hover:text-white'
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

/* ── Sidebar nav item ─────────────────────────────────────────── */
const NavItem = ({ icon: Icon, label, active, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      active
        ? 'gradient-brand text-white shadow-lg shadow-brand-500/20'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <Icon size={17} />
    <span className="flex-1 text-left">{label}</span>
    {badge > 0 && (
      <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold min-w-[20px] text-center">
        {badge}
      </span>
    )}
  </button>
);

/* ════════════════════════════════════════════════════════════════
   TAB: OVERVIEW
════════════════════════════════════════════════════════════════ */
function OverviewTab({ stats, loading }) {
  if (loading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => <div key={i} className="glass rounded-2xl h-28 animate-pulse" />)}
    </div>
  );
  if (!stats) return <EmptyState label="Could not load stats" />;

  return (
    <div className="space-y-8">
      <SectionHeader icon={BarChart3} title="Platform Overview" sub="Live site-wide metrics" />

      {/* Revenue spotlight */}
      <div
        className="rounded-2xl p-6 flex flex-col md:flex-row md:items-center gap-6"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.10))', border: '1px solid rgba(99,102,241,0.25)' }}
      >
        <div className="flex-1">
          <p className="text-slate-400 text-sm mb-1">Total Platform Revenue</p>
          <p className="text-4xl font-extrabold text-white">{fmt(stats.revenue?.total)}</p>
          <p className="text-slate-500 text-xs mt-1">From all confirmed transactions</p>
        </div>
        <div className="flex gap-8">
          <div className="text-center">
            <p className="text-emerald-400 font-bold text-xl">{fmt(stats.revenue?.fromSales)}</p>
            <p className="text-slate-500 text-xs mt-0.5">From Sales</p>
          </div>
          <div className="w-px bg-white/10" />
          <div className="text-center">
            <p className="text-brand-400 font-bold text-xl">{fmt(stats.revenue?.fromRent)}</p>
            <p className="text-slate-500 text-xs mt-0.5">From Rentals</p>
          </div>
        </div>
      </div>

      {/* Stat cards grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users}         label="Total Users"          value={stats.users?.total}              sub={`${stats.users?.blocked} blocked`}          color="brand"   />
        <StatCard icon={Package}       label="Listed Items"         value={stats.items?.total}              sub={`${stats.items?.active} active`}            color="emerald" />
        <StatCard icon={ArrowLeftRight} label="Total Transactions"  value={stats.transactions?.total}       sub={`${stats.transactions?.pending} pending`}   color="amber"   />
        <StatCard icon={Flag}          label="Reports Filed"        value={stats.reports?.total}            sub="User complaints"                            color="red"     />
        <StatCard icon={ShoppingCart}  label="Bought Transactions"  value={stats.transactions?.bought}      color="emerald" />
        <StatCard icon={BookOpen}      label="Rented Transactions"  value={stats.transactions?.borrowed}    color="brand"   />
        <StatCard icon={Clock}         label="Pending Requests"     value={stats.transactions?.pending}     color="amber"   />
        <StatCard icon={Ban}           label="Blocked Accounts"     value={stats.users?.blocked}            color="red"     />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   TAB: LISTINGS
════════════════════════════════════════════════════════════════ */
function ListingsTab() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');
  const [search, setSearch]   = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter) params.set('status', filter);
      if (search) params.set('search', search);
      const { data } = await api.get(`/admin/items?${params}`);
      setItems(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <SectionHeader icon={Package} title="All Listings" sub="Every item on the platform" count={items.length} />
      <FilterBar
        active={filter}
        onChange={setFilter}
        options={[
          { label: 'All', value: '' },
          { label: 'For Sale', value: 'sale' },
          { label: 'For Rent', value: 'rent' },
          { label: 'Both', value: 'both' },
        ]}
      />
      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load()}
          placeholder="Search items… (press Enter)"
          className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass rounded-xl h-20 animate-pulse" />)}</div>
      ) : items.length === 0 ? <EmptyState label="No items found" /> : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item._id} className="glass rounded-xl p-4 flex gap-4 items-center hover:border-brand-500/20 transition-all">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-white/5 shrink-0">
                {(item.images?.[0] || item.imageUrl) ? (
                  <img src={item.images?.[0] || item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center"><PackageOpen size={20} className="text-slate-600" /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="text-white font-semibold text-sm truncate">{item.title}</p>
                  <Badge label={item.status} color={item.status} />
                  {!item.isAvailable && <Badge label="Sold/Unavailable" color="rejected" />}
                </div>
                <p className="text-slate-400 text-xs">
                  <span className="text-slate-500">By:</span> {item.owner?.name}
                  {item.owner?.department && <> · {item.owner.department}</>}
                </p>
                <p className="text-slate-500 text-[10px] mt-0.5">{item.category} · Listed {ago(item.createdAt)}</p>
              </div>
              <div className="text-right shrink-0">
                {item.salePrice && <p className="text-emerald-400 font-bold text-sm">{fmt(item.salePrice)}</p>}
                {item.rentPrice && <p className="text-brand-400 font-bold text-sm">{fmt(item.rentPrice)}<span className="text-slate-500 font-normal">/day</span></p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   TAB: TRANSACTIONS
════════════════════════════════════════════════════════════════ */
function TransactionsTab() {
  const [txns, setTxns]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeF, setTypeF]     = useState('');
  const [statusF, setStatusF] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeF)   params.set('type', typeF);
      if (statusF) params.set('status', statusF);
      const { data } = await api.get(`/admin/transactions?${params}`);
      setTxns(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [typeF, statusF]);

  useEffect(() => { load(); }, [load]);

  const statusColors = { pending: 'amber', active: 'emerald', completed: 'slate', returned: 'slate', rejected: 'red' };

  return (
    <div>
      <SectionHeader icon={ArrowLeftRight} title="All Transactions" sub="Every buy & rent across the platform" count={txns.length} />

      <div className="flex flex-wrap gap-3 mb-4">
        <FilterBar active={typeF} onChange={setTypeF}
          options={[{ label: 'All Types', value: '' }, { label: 'Bought', value: 'bought' }, { label: 'Borrowed', value: 'borrowed' }]}
        />
        <FilterBar active={statusF} onChange={setStatusF}
          options={[
            { label: 'All Status', value: '' },
            { label: 'Pending', value: 'pending' },
            { label: 'Approved', value: 'active' },
            { label: 'Completed', value: 'completed' },
            { label: 'Rejected', value: 'rejected' },
          ]}
        />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass rounded-xl h-24 animate-pulse" />)}</div>
      ) : txns.length === 0 ? <EmptyState label="No transactions found" /> : (
        <div className="space-y-3">
          {txns.map(tx => (
            <div key={tx._id} className="glass rounded-xl p-4 flex gap-4 items-start hover:border-brand-500/20 transition-all">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 shrink-0">
                {(tx.item?.images?.[0] || tx.item?.imageUrl) ? (
                  <img src={tx.item.images?.[0] || tx.item.imageUrl} alt={tx.item?.title} className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center"><PackageOpen size={18} className="text-slate-600" /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="text-white font-semibold text-sm">{tx.item?.title || 'Unknown Item'}</p>
                  <Badge label={tx.type === 'bought' ? 'Bought' : 'Rented'} color={tx.type} />
                  <Badge label={tx.status} color={statusColors[tx.status] || 'active'} />
                </div>
                <div className="flex gap-4 flex-wrap text-xs text-slate-400">
                  <span>🛒 Buyer: <span className="text-slate-300">{tx.buyer?.name}</span></span>
                  <span>📦 Seller: <span className="text-slate-300">{tx.seller?.name}</span></span>
                </div>
                {tx.startDate && (
                  <p className="text-[10px] text-brand-400 mt-0.5">
                    📅 {date(tx.startDate)} → {date(tx.endDate)}
                  </p>
                )}
                <p className="text-slate-500 text-[10px] mt-0.5">{ago(tx.createdAt)}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-brand-400 font-bold">{fmt(tx.price)}</p>
                <p className="text-slate-500 text-[10px]">{tx.paymentMode?.toUpperCase()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   TAB: USERS
════════════════════════════════════════════════════════════════ */
function UsersTab({ onReportsView }) {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [blockingId, setBlkId]  = useState(null);
  const [blockReason, setReason] = useState('');
  const [confirmBlock, setConfirmBlock] = useState(null); // user obj

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleBlock = async (user) => {
    setBlkId(user._id);
    try {
      await api.put(`/admin/users/${user._id}/block`, { reason: blockReason });
      setConfirmBlock(null);
      setReason('');
      load();
    } catch { /* silent */ }
    finally { setBlkId(null); }
  };

  const handleUnblock = async (userId) => {
    setBlkId(userId);
    try {
      await api.put(`/admin/users/${userId}/unblock`);
      load();
    } catch { /* silent */ }
    finally { setBlkId(null); }
  };

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SectionHeader icon={Users} title="All Users" sub="Manage accounts and permissions" count={users.length} />

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or department…"
          className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        />
      </div>

      {/* Block confirm dialog */}
      {confirmBlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setConfirmBlock(null)} />
          <div className="relative glass rounded-2xl p-6 w-full max-w-sm shadow-2xl" style={{ animation: 'slideUp 0.2s ease' }}>
            <h3 className="text-white font-bold text-lg mb-1">Block User</h3>
            <p className="text-slate-400 text-sm mb-4">
              Block <span className="text-white font-semibold">{confirmBlock.name}</span>? They will be unable to login.
            </p>
            <textarea
              value={blockReason}
              onChange={e => setReason(e.target.value)}
              placeholder="Reason for blocking (optional)…"
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-red-500/40 mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setConfirmBlock(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm font-semibold hover:bg-white/10 transition-colors">
                Cancel
              </button>
              <button
                onClick={() => handleBlock(confirmBlock)}
                disabled={blockingId === confirmBlock._id}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg,#ef4444,#b91c1c)' }}
              >
                {blockingId === confirmBlock._id ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />}
                Block User
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass rounded-xl h-24 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? <EmptyState label="No users found" /> : (
        <div className="space-y-3">
          {filtered.map(u => (
            <div key={u._id}
              className={`glass rounded-xl p-4 flex gap-4 items-start transition-all ${u.isBlocked ? 'border-red-500/20' : 'hover:border-brand-500/20'}`}>
              {/* Avatar */}
              <div className="w-12 h-12 rounded-full shrink-0 overflow-hidden flex items-center justify-center font-bold text-white text-lg gradient-brand">
                {u.avatar
                  ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                  : u.name?.[0]?.toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="text-white font-semibold text-sm">{u.name}</p>
                  <Badge label={u.isBlocked ? 'Blocked' : 'Active'} color={u.isBlocked ? 'blocked' : 'active_u'} />
                  {u.reportCount > 0 && (
                    <span className="text-[10px] bg-red-500/15 text-red-400 border border-red-500/25 px-2 py-0.5 rounded-full font-semibold">
                      {u.reportCount} report{u.reportCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-slate-400 mt-1">
                  <span className="flex items-center gap-1"><Mail size={10}/> {u.email}</span>
                  {u.phone && <span className="flex items-center gap-1"><Phone size={10}/> {u.phone}</span>}
                  <span className="flex items-center gap-1"><GraduationCap size={10}/> {u.department}</span>
                  {u.university && <span className="flex items-center gap-1"><Building2 size={10}/> {u.university}</span>}
                  <span className="flex items-center gap-1"><Calendar size={10}/> Joined {date(u.createdAt)}</span>
                </div>
                {u.isBlocked && u.blockedReason && (
                  <p className="text-red-400 text-[10px] mt-1">Blocked: {u.blockedReason}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 shrink-0">
                {u.reportCount > 0 && (
                  <button
                    onClick={() => onReportsView(u)}
                    className="flex items-center gap-1.5 text-[10px] font-semibold text-amber-400 bg-amber-500/8 border border-amber-500/20 px-2.5 py-1.5 rounded-lg hover:bg-amber-500/15 transition-colors"
                  >
                    <Eye size={10} /> View Reports
                  </button>
                )}
                {u.isBlocked ? (
                  <button
                    onClick={() => handleUnblock(u._id)}
                    disabled={blockingId === u._id}
                    className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400 bg-emerald-500/8 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg hover:bg-emerald-500/15 transition-colors disabled:opacity-50"
                  >
                    {blockingId === u._id ? <Loader2 size={10} className="animate-spin" /> : <ShieldCheck size={10} />}
                    Unblock
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmBlock(u)}
                    className="flex items-center gap-1.5 text-[10px] font-semibold text-red-400 bg-red-500/8 border border-red-500/20 px-2.5 py-1.5 rounded-lg hover:bg-red-500/15 transition-colors"
                  >
                    <ShieldOff size={10} /> Block
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes slideUp { from { opacity:0;transform:translateY(12px); } to { opacity:1;transform:translateY(0); } }`}</style>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   TAB: REPORTS
════════════════════════════════════════════════════════════════ */
function ReportsTab({ filterUser, onClearFilter }) {
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = filterUser
        ? `/admin/reports/user/${filterUser._id}`
        : '/admin/reports';
      const { data } = await api.get(url);
      setReports(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [filterUser]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <SectionHeader icon={Flag} title="Reports" sub={filterUser ? `Reports against ${filterUser.name}` : 'All user reports'} count={reports.length} />
        {filterUser && (
          <button
            onClick={onClearFilter}
            className="text-xs text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors"
          >
            ✕ Clear Filter
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass rounded-xl h-20 animate-pulse" />)}</div>
      ) : reports.length === 0 ? <EmptyState label="No reports found" /> : (
        <div className="space-y-3">
          {reports.map(r => {
            const isOpen = expanded === r._id;
            return (
              <div key={r._id} className="glass rounded-xl overflow-hidden border border-white/8 hover:border-red-500/20 transition-all">
                {/* Header row */}
                <button
                  className="w-full flex items-center gap-3 p-4 text-left"
                  onClick={() => setExpanded(isOpen ? null : r._id)}
                >
                  <div className="w-9 h-9 rounded-lg bg-red-500/15 flex items-center justify-center shrink-0">
                    <Flag size={15} className="text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{r.reason}</p>
                    <p className="text-slate-500 text-[10px] mt-0.5">
                      Against <span className="text-red-400">{r.reportedUser?.name || 'Unknown'}</span>
                      {' · '}Reported by <span className="text-slate-300">{r.reporter?.name}</span>
                      {' · '}{ago(r.createdAt)}
                    </p>
                  </div>
                  {isOpen ? <ChevronUp size={15} className="text-slate-400 shrink-0" /> : <ChevronDown size={15} className="text-slate-400 shrink-0" />}
                </button>

                {/* Expanded body */}
                {isOpen && (
                  <div className="px-4 pb-4 border-t border-white/8 pt-3 space-y-3">
                    {r.itemTitle && (
                      <div className="flex items-center gap-2">
                        <Package size={12} className="text-slate-500" />
                        <span className="text-slate-400 text-xs">Item: <span className="text-white">{r.itemTitle}</span></span>
                      </div>
                    )}
                    {r.details && (
                      <div className="bg-white/3 rounded-xl p-3 border border-white/6">
                        <p className="text-slate-300 text-xs leading-relaxed">{r.details}</p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
                      <span><Mail size={10} className="inline mr-1"/>{r.reporter?.email}</span>
                      <span><GraduationCap size={10} className="inline mr-1"/>{r.reporter?.department}</span>
                      {r.reportedUser?.isBlocked && <Badge label="User Already Blocked" color="rejected" />}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   MAIN ADMIN DASHBOARD
════════════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'overview',      label: 'Overview',      icon: LayoutDashboard },
  { id: 'listings',      label: 'Listings',       icon: Package         },
  { id: 'transactions',  label: 'Transactions',   icon: ArrowLeftRight  },
  { id: 'users',         label: 'Users',          icon: Users           },
  { id: 'reports',       label: 'Reports',        icon: Flag            },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab,    setActiveTab]    = useState('overview');
  const [stats,        setStats]        = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [reportFilter, setReportFilter] = useState(null); // user obj to filter reports
  const [pendingCount, setPendingCount] = useState(0);
  const [reportCount,  setReportCount]  = useState(0);
  const [sidebarOpen,  setSidebarOpen]  = useState(true);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
      setPendingCount(data.transactions?.pending || 0);
      setReportCount(data.reports?.total || 0);
    } catch { /* silent */ }
    finally { setStatsLoading(false); }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const handleViewReports = (userObj) => {
    setReportFilter(userObj);
    setActiveTab('reports');
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#060b15' }}>

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside
        className={`shrink-0 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-60' : 'w-16'}`}
        style={{ background: 'rgba(255,255,255,0.02)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-white/6 ${!sidebarOpen ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shrink-0 shadow-lg shadow-brand-500/30">
            <LayoutDashboard size={18} className="text-white" />
          </div>
          {sidebarOpen && (
            <div>
              <p className="text-white font-bold text-sm leading-tight">LendIt Admin</p>
              <p className="text-slate-500 text-[10px]">Control Panel</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              title={!sidebarOpen ? tab.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? 'gradient-brand text-white shadow-lg shadow-brand-500/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              } ${!sidebarOpen ? 'justify-center' : ''}`}
            >
              <tab.icon size={17} className="shrink-0" />
              {sidebarOpen && (
                <>
                  <span className="flex-1 text-left">{tab.label}</span>
                  {tab.id === 'transactions' && pendingCount > 0 && (
                    <span className="text-[10px] bg-amber-500 text-white rounded-full px-1.5 font-bold">{pendingCount}</span>
                  )}
                  {tab.id === 'reports' && reportCount > 0 && (
                    <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 font-bold">{reportCount}</span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom: user + logout */}
        <div className="px-2 py-3 border-t border-white/6 space-y-1">
          {sidebarOpen && (
            <div className="flex items-center gap-2 px-3 py-2 mb-1">
              <div className="w-7 h-7 rounded-full gradient-brand flex items-center justify-center text-xs font-bold text-white">A</div>
              <div className="min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user?.name || 'Admin'}</p>
                <p className="text-slate-500 text-[10px] truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            title="Logout"
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-all ${!sidebarOpen ? 'justify-center' : ''}`}
          >
            <LogOut size={15} />
            {sidebarOpen && <span>Logout</span>}
          </button>
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:bg-white/5 hover:text-white transition-all ${!sidebarOpen ? 'justify-center' : ''}`}
          >
            <ArrowLeftRight size={14} />
            {sidebarOpen && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/6 shrink-0">
          <div>
            <h1 className="text-white font-bold text-xl">
              {TABS.find(t => t.id === activeTab)?.label}
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            onClick={loadStats}
            title="Refresh stats"
            className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'overview'     && <OverviewTab stats={stats} loading={statsLoading} />}
          {activeTab === 'listings'     && <ListingsTab />}
          {activeTab === 'transactions' && <TransactionsTab />}
          {activeTab === 'users'        && <UsersTab onReportsView={handleViewReports} />}
          {activeTab === 'reports'      && (
            <ReportsTab
              filterUser={reportFilter}
              onClearFilter={() => setReportFilter(null)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
