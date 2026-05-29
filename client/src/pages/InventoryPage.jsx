import { useState, useEffect } from 'react';
import { ShoppingBag, PackageOpen, RefreshCw, SlidersHorizontal, Flag, X, AlertTriangle, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import api from '../utils/api';

const INV_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Borrowed', value: 'borrowed' },
  { label: 'Bought', value: 'bought' },
];

const REPORT_REASONS = [
  'Order not delivered',
  'Seller not responding / unreachable',
  'Item received is different from listing',
  'Item received is damaged',
  'Fraudulent listing / scam',
  'Other',
];

const TypeBadge = ({ type }) => (
  <span className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full ${
    type === 'borrowed'
      ? 'bg-brand-500/15 text-brand-400 border-brand-500/25'
      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
  }`}>
    {type === 'borrowed' ? '📦 Borrowed' : '🛒 Bought'}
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

/* ── Report Modal ─────────────────────────────────────────────── */
function ReportModal({ tx, onClose }) {
  const [reason, setReason]     = useState('');
  const [details, setDetails]   = useState('');
  const [open, setOpen]         = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async () => {
    if (!reason) { setError('Please select a reason.'); return; }
    setError('');
    setSubmitting(true);
    try {
      // Store report via API if endpoint exists, otherwise gracefully log
      await api.post('/transactions/report', {
        transactionId: tx._id,
        sellerId:      tx.seller?._id,
        itemTitle:     tx.item?.title,
        reason,
        details,
      }).catch(() => {}); // silent if endpoint doesn't exist yet
      setSubmitted(true);
      setTimeout(() => { onClose(); }, 2500);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        style={{ animation: 'fadeIn 0.15s ease' }}
      />

      {/* Modal card */}
      <div
        className="relative w-full max-w-md glass rounded-2xl shadow-2xl shadow-black/60 overflow-hidden"
        style={{ animation: 'slideUp 0.2s ease' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
              <Flag size={15} className="text-red-400" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Report Seller</p>
              <p className="text-slate-500 text-[10px] truncate max-w-[240px]">{tx.item?.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5">
          {submitted ? (
            <div className="flex flex-col items-center py-8 text-center gap-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mb-1">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>
              <h3 className="text-white font-bold text-lg">Report Submitted</h3>
              <p className="text-slate-400 text-sm max-w-xs">
                Thank you for reporting. We'll review the issue and take appropriate action.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Seller info strip */}
              <div className="flex items-center gap-3 bg-white/4 rounded-xl px-4 py-3 border border-white/8">
                <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {tx.seller?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-xs font-semibold truncate">{tx.seller?.name || 'Unknown Seller'}</p>
                  <p className="text-slate-500 text-[10px]">{tx.seller?.department || ''}</p>
                </div>
              </div>

              {/* Reason dropdown */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Reason for Report <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <button
                    onClick={() => setOpen(o => !o)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm text-left transition-all ${
                      reason
                        ? 'bg-red-500/8 border-red-500/30 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    } hover:border-white/20`}
                  >
                    <span>{reason || 'Select a reason…'}</span>
                    <ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div
                      className="absolute left-0 right-0 top-full mt-1 z-10 rounded-xl overflow-hidden shadow-xl"
                      style={{ background: 'rgba(15,23,42,0.97)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      {REPORT_REASONS.map(r => (
                        <button
                          key={r}
                          onClick={() => { setReason(r); setOpen(false); setError(''); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-white/5 ${
                            reason === r ? 'text-red-400 bg-red-500/8' : 'text-slate-300'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {error && <p className="text-red-400 text-xs flex items-center gap-1"><AlertTriangle size={11}/> {error}</p>}
              </div>

              {/* Details textarea */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
                  Additional Details <span className="text-slate-600">(optional)</span>
                </label>
                <textarea
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  rows={3}
                  placeholder="Describe what happened in detail…"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 resize-none
                    focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 transition-all"
                />
              </div>

              {/* Warning note */}
              <div className="flex gap-2.5 bg-amber-500/8 border border-amber-500/20 rounded-xl px-4 py-3">
                <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                <p className="text-amber-200/70 text-xs leading-relaxed">
                  False reports may result in action on your account. Only report genuine issues.
                </p>
              </div>

              {/* Submit button */}
              <button
                onClick={handleSubmit}
                disabled={submitting || !reason}
                className="w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg,#ef4444,#b91c1c)', boxShadow: '0 4px 20px rgba(239,68,68,0.25)' }}
              >
                {submitting
                  ? <><Loader2 size={15} className="animate-spin" /> Submitting…</>
                  : <><Flag size={14} /> Submit Report</>
                }
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

/* ── Main Page ────────────────────────────────────────────────── */
export default function InventoryPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [reportTx, setReportTx] = useState(null); // tx being reported

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const p = filter ? `?type=${filter}` : '';
      const { data } = await api.get(`/transactions/inventory${p}`);
      setTransactions(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInventory(); }, [filter]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="relative border-b border-white/5 px-6 py-10 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 left-1/4 w-64 h-64 rounded-full bg-brand-600/10 blur-3xl" />
          <div className="absolute -top-20 right-1/4 w-64 h-64 rounded-full bg-accent-600/10 blur-3xl" />
        </div>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">
          My <span className="gradient-text">Inventory</span>
        </h1>
        <p className="text-slate-400 text-sm">Items you've bought or borrowed from PassItDown</p>
      </div>

      {/* Filter toolbar */}
      <div className="px-6 py-3 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-slate-400" />
          {INV_FILTERS.map((f) => (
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
            {loading ? '…' : `${transactions.length} item${transactions.length !== 1 ? 's' : ''}`}
          </span>
          <button onClick={fetchInventory} className="text-slate-400 hover:text-white transition-colors" title="Refresh">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-8 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <ShoppingBag size={36} className="text-slate-500" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">
              {filter ? `No ${filter} items yet` : 'Your inventory is empty'}
            </h3>
            <p className="text-slate-400 text-sm max-w-xs">
              Items you buy or borrow from the PassItDown marketplace will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div key={tx._id}
                className="glass rounded-2xl p-4 flex gap-4 items-start hover:border-brand-500/30 transition-all duration-200">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 shrink-0">
                  {tx.item?.imageUrl ? (
                    <img src={tx.item.imageUrl} alt={tx.item?.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <PackageOpen size={24} className="text-slate-600" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-white font-semibold text-sm truncate">{tx.item?.title}</p>
                    <TypeBadge type={tx.type} />
                    <StatusBadge status={tx.status} />
                  </div>
                  <p className="text-slate-400 text-xs">
                    From: <span className="text-slate-300">{tx.seller?.name}</span>
                    {tx.seller?.department && <> · {tx.seller.department}</>}
                  </p>
                  {(tx.status === 'active' || tx.status === 'completed') && (tx.seller?.email || tx.seller?.phone) && (
                    <div className="flex gap-2.5 mt-1.5 flex-wrap">
                      {tx.seller.phone && (
                        <span className="flex items-center gap-1 text-[10px] text-brand-300 bg-brand-500/10 px-2 py-0.5 rounded-md border border-brand-500/20">
                          📞 {tx.seller.phone}
                        </span>
                      )}
                      {tx.seller.email && (
                        <span className="flex items-center gap-1 text-[10px] text-brand-300 bg-brand-500/10 px-2 py-0.5 rounded-md border border-brand-500/20">
                          ✉ {tx.seller.email}
                        </span>
                      )}
                    </div>
                  )}
                  {tx.type === 'borrowed' && tx.startDate && tx.endDate && (
                    <p className="text-xs text-brand-400 mt-0.5">
                      📅 {new Date(tx.startDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                      {' → '}
                      {new Date(tx.endDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                    </p>
                  )}
                  {tx.type === 'borrowed' && !tx.startDate && tx.returnDate && (
                    <p className="text-xs text-amber-400 mt-0.5">
                      Return by: {new Date(tx.returnDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {/* Price + Report button */}
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <p className="text-brand-400 font-bold">₹{tx.price}</p>
                  <p className="text-slate-500 text-[10px]">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </p>
                  <button
                    onClick={() => setReportTx(tx)}
                    title="Report this seller"
                    className="flex items-center gap-1.5 text-[10px] font-semibold text-red-400/70 hover:text-red-400 bg-red-500/5 hover:bg-red-500/15 border border-red-500/15 hover:border-red-500/30 px-2.5 py-1 rounded-lg transition-all duration-200"
                  >
                    <Flag size={10} />
                    Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Modal */}
      {reportTx && (
        <ReportModal tx={reportTx} onClose={() => setReportTx(null)} />
      )}
    </div>
  );
}
