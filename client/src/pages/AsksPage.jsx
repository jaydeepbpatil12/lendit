import { useState, useEffect } from 'react';
import { ShoppingBag, PackageOpen, RefreshCw, SlidersHorizontal, Check, User, Phone, Mail, GraduationCap, Calendar, ShieldAlert } from 'lucide-react';
import api from '../utils/api';

const ASKS_FILTERS = [
  { label: 'All Requests', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved & Active', value: 'active' },
];

const TypeBadge = ({ type }) => (
  <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full ${
    type === 'borrowed'
      ? 'bg-brand-500/15 text-brand-400 border-brand-500/25'
      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
  }`}>
    {type === 'borrowed' ? '📦 Rent' : '🛒 Buy'}
  </span>
);

const StatusBadge = ({ status }) => {
  const map = {
    pending:   'bg-amber-500/15 text-amber-400 border-amber-500/25',
    active:    'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    completed: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
    returned:  'bg-slate-500/15 text-slate-400 border-slate-500/25',
    rejected:  'bg-red-500/15 text-red-400 border-red-500/25',
  };
  const labels = {
    pending: 'Pending',
    active: 'Approved',
    completed: 'Completed',
    returned: 'Returned',
    rejected: 'Rejected',
  };
  return (
    <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full capitalize ${map[status] || map.active}`}>
      {labels[status] || status}
    </span>
  );
};

export default function AsksPage() {
  const [asks, setAsks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [actionId, setActionId] = useState(null); // tracking approval actions

  const fetchAsks = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/transactions/asks');
      setAsks(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load booking requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAsks();
  }, []);

  const handleApprove = async (id) => {
    setActionId(id);
    try {
      await api.put(`/transactions/${id}/approve`);
      setAsks(prev => prev.map(ask => ask._id === id ? { ...ask, status: 'active' } : ask));
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to approve booking.');
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (id) => {
    setActionId(id);
    try {
      await api.put(`/transactions/${id}/reject`);
      setAsks(prev => prev.map(ask => ask._id === id ? { ...ask, status: 'rejected' } : ask));
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to reject transaction.');
    } finally {
      setActionId(null);
    }
  };

  const filteredAsks = filter ? asks.filter(a => a.status === filter) : asks;

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="relative border-b border-white/5 px-6 py-10 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 left-1/4 w-64 h-64 rounded-full bg-brand-600/10 blur-3xl" />
          <div className="absolute -top-20 right-1/4 w-64 h-64 rounded-full bg-accent-600/10 blur-3xl" />
        </div>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">
          Incoming <span className="gradient-text">Asks</span>
        </h1>
        <p className="text-slate-400 text-sm">Approve and manage bookings for your listed items</p>
      </div>

      {/* Filter toolbar */}
      <div className="px-6 py-3 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-slate-400" />
          {ASKS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === f.value
                  ? 'gradient-brand text-white'
                  : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            {loading ? '…' : `${filteredAsks.length} ask${filteredAsks.length !== 1 ? 's' : ''}`}
          </span>
          <button onClick={fetchAsks} className="text-slate-400 hover:text-white transition-colors" title="Refresh">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-8 max-w-4xl mx-auto w-full">
        {error && (
          <div className="glass border border-red-500/20 rounded-2xl p-5 text-center my-6 flex flex-col items-center gap-3">
            <ShieldAlert className="text-red-400" size={32} />
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={fetchAsks} className="text-brand-400 text-sm font-semibold hover:underline">Try again</button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        ) : filteredAsks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <ShoppingBag size={36} className="text-slate-500" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              {filter ? `No ${filter} requests` : 'No incoming booking requests yet'}
            </h3>
            <p className="text-slate-400 text-sm max-w-xs">
              When other campus members request or buy your listed items, they will appear here for your approval.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredAsks.map((ask) => (
              <div
                key={ask._id}
                className="glass rounded-2xl p-5 border border-white/5 hover:border-brand-500/30 transition-all duration-300 flex flex-col gap-5"
              >
                {/* Upper row: Item details */}
                <div className="flex gap-4 items-start pb-4 border-b border-white/5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 shrink-0">
                    {ask.item?.imageUrl ? (
                      <img src={ask.item.imageUrl} alt={ask.item?.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PackageOpen size={24} className="text-slate-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-white font-semibold text-sm truncate">{ask.item?.title || 'Unknown Item'}</p>
                      <TypeBadge type={ask.type} />
                      <StatusBadge status={ask.status} />
                    </div>
                    <p className="text-slate-500 text-xs flex items-center gap-1">
                      Category: <span className="text-slate-300 font-medium">{ask.item?.category || '—'}</span>
                    </p>
                    {ask.type === 'borrowed' && ask.startDate && ask.endDate && (
                      <p className="text-xs text-brand-400 mt-1.5 flex items-center gap-1.5">
                        <Calendar size={13} />
                        <span>
                          {new Date(ask.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {' → '}
                          {new Date(ask.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-brand-400 font-bold text-base">₹{ask.price}</p>
                    <p className="text-slate-500 text-[10px] mt-0.5">
                      Requested: {new Date(ask.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Middle row: Borrower details */}
                <div className="bg-white/5 p-4 rounded-xl flex flex-col md:flex-row gap-4 md:items-center justify-between border border-white/5">
                  <div className="flex items-center gap-3">
                    {ask.buyer?.avatar ? (
                      <img src={ask.buyer.avatar} alt={ask.buyer.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/20" />
                    ) : (
                      <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center font-bold text-white text-sm shrink-0">
                        {ask.buyer?.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    <div>
                      <p className="text-white text-sm font-semibold">{ask.buyer?.name || 'Unknown User'}</p>
                      <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1">
                        <GraduationCap size={13} className="text-brand-400 shrink-0" />
                        <span>{ask.buyer?.department || ''} {ask.buyer?.university ? `· ${ask.buyer.university}` : ''}</span>
                      </p>
                    </div>
                  </div>

                  {/* Contacts */}
                  <div className="flex flex-col sm:flex-row gap-3 text-xs text-slate-300">
                    {ask.buyer?.phone && (
                      <a href={`tel:${ask.buyer.phone}`} className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-all">
                        <Phone size={12} className="text-brand-400" />
                        <span>{ask.buyer.phone}</span>
                      </a>
                    )}
                    {ask.buyer?.email && (
                      <a href={`mailto:${ask.buyer.email}`} className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg hover:bg-white/10 hover:text-white transition-all">
                        <Mail size={12} className="text-brand-400" />
                        <span className="truncate max-w-[150px]">{ask.buyer.email}</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Lower row: Actions */}
                <div className="flex justify-between items-center pt-2">
                  <div className="text-[11px] text-slate-500">
                    Payment Mode: <span className="text-slate-400 uppercase font-semibold">{ask.paymentMode || 'cod'}</span>
                  </div>

                  <div>
                    {ask.status === 'pending' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApprove(ask._id)}
                          disabled={actionId === ask._id}
                          className="gradient-brand text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-brand-500/20 flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {actionId === ask._id ? (
                            <div className="w-3.5 h-3.5 rounded-full border border-white border-t-transparent animate-spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          <span>Confirm</span>
                        </button>
                        <button
                          onClick={() => handleReject(ask._id)}
                          disabled={actionId === ask._id}
                          className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold px-4 py-2.5 rounded-xl active:scale-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <span>Don't want to sell</span>
                        </button>
                      </div>
                    ) : ask.status === 'active' ? (
                      <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl text-xs font-bold">
                        <Check size={14} />
                        <span>Approved</span>
                      </div>
                    ) : ask.status === 'rejected' ? (
                      <div className="flex items-center gap-1.5 text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold">
                        <span>Rejected</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-slate-400 bg-slate-500/10 border border-slate-500/20 px-4 py-2 rounded-xl text-xs font-bold">
                        <span>{ask.status}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
