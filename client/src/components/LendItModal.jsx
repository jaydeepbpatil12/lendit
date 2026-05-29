import { useState, useEffect, useCallback } from 'react';
import {
  X, ChevronLeft, ChevronRight, CalendarDays,
  Banknote, Smartphone, CheckCircle2, Loader2, AlertCircle,
} from 'lucide-react';
import api from '../utils/api';

/* ─── helpers ─────────────────────────────────────────────── */
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

function toYMD(date) {
  // Returns "YYYY-MM-DD" in local time
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseYMD(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(a, b) {
  return Math.round((b - a) / 86400000) + 1;
}

/* ─── Calendar ─────────────────────────────────────────────── */
function Calendar({ startDate, endDate, onSelect, bookedRanges }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  // Build grid
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  function isBooked(ymd) {
    const d = parseYMD(ymd);
    return bookedRanges.some(r => {
      const s = new Date(r.startDate); s.setHours(0,0,0,0);
      const e = new Date(r.endDate);   e.setHours(0,0,0,0);
      return d >= s && d <= e;
    });
  }

  function isInRange(ymd) {
    if (!startDate || !endDate) return false;
    const d = parseYMD(ymd);
    return d > parseYMD(startDate) && d < parseYMD(endDate);
  }

  function handleClick(ymd) {
    const d = parseYMD(ymd);
    if (d < today || isBooked(ymd)) return;

    if (!startDate || (startDate && endDate)) {
      // Start fresh selection
      onSelect(ymd, null);
    } else {
      // Have start, picking end
      if (ymd < startDate) {
        onSelect(ymd, null);
      } else {
        // Make sure no booked date is in this range
        let conflict = false;
        const s = parseYMD(startDate);
        const e = parseYMD(ymd);
        const cur = new Date(s);
        while (cur <= e) {
          if (isBooked(toYMD(cur))) { conflict = true; break; }
          cur.setDate(cur.getDate() + 1);
        }
        if (conflict) return; // silently ignore — booked dates block range
        onSelect(startDate, ymd);
      }
    }
  }

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="select-none">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth}
          className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <ChevronLeft size={16} />
        </button>
        <span className="text-white font-semibold text-sm">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button onClick={nextMonth}
          className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[10px] text-slate-500 font-semibold py-1">{d}</div>
        ))}
      </div>

      {/* Cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} />;
          const ymd = `${viewYear}-${String(viewMonth + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const isPast    = parseYMD(ymd) < today;
          const booked    = isBooked(ymd);
          const isStart   = startDate === ymd;
          const isEnd     = endDate   === ymd;
          const inRange   = isInRange(ymd);
          const isToday   = toYMD(today) === ymd;

          let cls = 'relative w-full aspect-square flex items-center justify-center text-xs font-medium rounded-lg transition-all ';

          if (booked) {
            cls += 'bg-red-500/10 text-red-400/60 cursor-not-allowed line-through';
          } else if (isPast) {
            cls += 'text-slate-700 cursor-not-allowed';
          } else if (isStart || isEnd) {
            cls += 'gradient-brand text-white font-bold shadow-lg shadow-brand-500/30 z-10 cursor-pointer';
          } else if (inRange) {
            cls += 'bg-brand-500/15 text-brand-300 cursor-pointer rounded-none';
          } else {
            cls += 'text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer';
            if (isToday) cls += ' ring-1 ring-brand-400/50';
          }

          // Round range edges
          if (inRange) {
            if (idx % 7 === 0 || cells[idx - 1] === null || isBooked(`${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(day-1).padStart(2,'0')}`)) cls += ' rounded-l-lg';
            if (idx % 7 === 6 || day === daysInMonth) cls += ' rounded-r-lg';
          }

          return (
            <button key={ymd} onClick={() => handleClick(ymd)} className={cls}>
              {day}
              {booked && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-red-400/60" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 text-[10px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm gradient-brand inline-block" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-brand-500/15 inline-block" /> In range
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-500/20 inline-block" /> Booked
        </span>
      </div>
    </div>
  );
}

/* ─── Step indicators ─────────────────────────────────────── */
function StepDot({ n, current, done }) {
  const active = current === n;
  const completed = done >= n;
  return (
    <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border transition-all ${
      completed && !active ? 'gradient-brand text-white border-transparent' :
      active ? 'border-brand-400 text-brand-400 bg-brand-500/10' :
      'border-white/10 text-slate-600'
    }`}>
      {completed && !active ? '✓' : n}
    </div>
  );
}

/* ─── Main Modal ───────────────────────────────────────────── */
export default function LendItModal({ item, onClose, onSuccess }) {
  const [selectedFlow, setSelectedFlow] = useState(
    item.status === 'both' ? null : (item.status === 'rent' ? 'borrowed' : 'bought')
  );

  const isRent   = selectedFlow === 'borrowed';
  const isSale   = selectedFlow === 'bought';
  const flowType = selectedFlow;

  const [step, setStep]           = useState(1); // 1=dates(rent)|payment(sale), 2=payment(rent), 3=confirm
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate]     = useState(null);
  const [payment, setPayment]     = useState('');
  const [bookedRanges, setBookedRanges] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const [done, setDone]           = useState(false);

  // Fetch booked dates
  useEffect(() => {
    if (item.status !== 'rent' && item.status !== 'both') return;
    api.get(`/transactions/booked-dates/${item._id}`)
      .then(({ data }) => setBookedRanges(data))
      .catch(() => {});
  }, [item._id]);

  const totalDays   = startDate && endDate ? daysBetween(parseYMD(startDate), parseYMD(endDate)) : 0;
  const rentPerDay  = item.rentPrice ?? item.price ?? 0;
  const totalAmount = isRent
    ? totalDays * rentPerDay
    : (item.salePrice ?? item.price ?? 0);

  function handleDateSelect(s, e) {
    setStartDate(s);
    setEndDate(e);
  }

  function goToPayment() {
    if (isRent && (!startDate || !endDate)) {
      setError('Please select both start and end dates.');
      return;
    }
    setError('');
    setStep(2);
  }

  function goToConfirm() {
    if (!payment) { setError('Please select a payment mode.'); return; }
    setError('');
    // Rent has 3 steps (dates → payment → confirm), sale has 2 (payment → confirm)
    setStep(isRent ? 3 : 2);
  }

  async function handleConfirm() {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/transactions', {
        itemId:      item._id,
        type:        flowType,
        price:       totalAmount,
        startDate:   startDate || undefined,
        endDate:     endDate   || undefined,
        paymentMode: payment,
      });
      setDone(true);
      setTimeout(() => { onSuccess?.(); onClose(); }, 2200);
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // Total steps: rent=3, sale=2
  const totalSteps = isRent ? 3 : 2;
  const stepsDone  = step - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            {/* Steps */}
            <div className="flex items-center gap-1.5">
              {selectedFlow ? (
                isRent ? (
                  <>
                    <StepDot n={1} current={step} done={stepsDone} />
                    <div className={`h-px w-5 transition-colors ${step > 1 ? 'bg-brand-400' : 'bg-white/10'}`} />
                    <StepDot n={2} current={step} done={stepsDone} />
                    <div className={`h-px w-5 transition-colors ${step > 2 ? 'bg-brand-400' : 'bg-white/10'}`} />
                    <StepDot n={3} current={step} done={stepsDone} />
                  </>
                ) : (
                  <>
                    <StepDot n={1} current={step} done={stepsDone} />
                    <div className={`h-px w-5 transition-colors ${step > 1 ? 'bg-brand-400' : 'bg-white/10'}`} />
                    <StepDot n={2} current={step} done={stepsDone} />
                  </>
                )
              ) : (
                <span className="text-white font-semibold text-sm">Choose Preference</span>
              )}
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5">

          {/* ── SUCCESS ── */}
          {done && (
            <div className="flex flex-col items-center py-8 text-center gap-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mb-2">
                <CheckCircle2 size={36} className="text-emerald-400" />
              </div>
              <h3 className="text-white font-bold text-xl">Order Placed!</h3>
              <p className="text-slate-400 text-sm">
                Your item has been added to your inventory with <span className="text-amber-400 font-medium">Pending</span> status.
              </p>
            </div>
          )}

          {/* ── FLOW CHOICE SCREEN (if BOTH) ── */}
          {!done && selectedFlow === null && (
            <div className="flex flex-col gap-4 py-4 text-center">
              <h2 className="text-white font-bold text-lg mb-1">Acquire Item</h2>
              <p className="text-slate-400 text-xs mb-4">This item is available for both sale and rent. Please choose your preference.</p>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setSelectedFlow('borrowed')}
                  className="flex items-center gap-4 p-4 rounded-xl border-2 border-white/10 bg-white/3 hover:border-brand-500/40 hover:bg-brand-500/5 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shrink-0">
                    <CalendarDays size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Rent / Borrow</p>
                    <p className="text-brand-400 text-xs font-semibold mt-0.5">₹{item.rentPrice}/day</p>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedFlow('bought')}
                  className="flex items-center gap-4 p-4 rounded-xl border-2 border-white/10 bg-white/3 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <Banknote size={18} className="text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Buy / Purchase</p>
                    <p className="text-emerald-400 text-xs font-semibold mt-0.5">₹{item.salePrice ?? item.price}</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 1: Date selection (rent) ── */}
          {!done && selectedFlow && step === 1 && isRent && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <CalendarDays size={16} className="text-brand-400" />
                <h2 className="text-white font-semibold">Select Rental Dates</h2>
              </div>
              <Calendar
                startDate={startDate}
                endDate={endDate}
                onSelect={handleDateSelect}
                bookedRanges={bookedRanges}
              />
              {startDate && endDate && (
                <div className="mt-4 glass rounded-xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">
                      {new Date(startDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                      {' '} → {' '}
                      {new Date(endDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                      <span className="ml-1.5 text-slate-500">({totalDays} day{totalDays !== 1 ? 's' : ''})</span>
                    </p>
                  </div>
                  <p className="text-brand-400 font-bold">₹{totalAmount}</p>
                </div>
              )}
              {error && <p className="text-red-400 text-xs mt-3 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}
              <div className="flex gap-3 mt-4">
                {item.status === 'both' && (
                  <button onClick={() => setSelectedFlow(null)}
                    className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-semibold text-sm hover:bg-white/10 transition-colors">
                    Back
                  </button>
                )}
                <button
                  onClick={goToPayment}
                  disabled={!startDate || !endDate}
                  className="flex-1 gradient-brand text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 1 (sale): skip straight to payment ── */}
          {!done && selectedFlow && step === 1 && !isRent && (
            <div>
              <h2 className="text-white font-semibold mb-1">Confirm Purchase</h2>
              <p className="text-slate-400 text-sm mb-5">You're about to buy this item.</p>
              <div className="glass rounded-xl px-4 py-3 flex items-center justify-between mb-5">
                <p className="text-slate-300 text-sm font-medium">{item.title}</p>
                <p className="text-emerald-400 font-bold">₹{totalAmount}</p>
              </div>
              {/* Payment options */}
              <PaymentStep payment={payment} setPayment={setPayment} error={error} />
              <div className="flex gap-3 mt-4">
                {item.status === 'both' && (
                  <button onClick={() => setSelectedFlow(null)}
                    className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-semibold text-sm hover:bg-white/10 transition-colors">
                    Back
                  </button>
                )}
                <button
                  onClick={goToConfirm}
                  disabled={!payment}
                  className="flex-1 gradient-brand text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2 (rent): payment ── */}
          {!done && selectedFlow && step === 2 && isRent && (
            <div>
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Banknote size={16} className="text-brand-400" /> Payment Mode
              </h2>
              <PaymentStep payment={payment} setPayment={setPayment} error={error} />
              {error && <p className="text-red-400 text-xs mt-2 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}
              <div className="flex gap-3 mt-4">
                <button onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-semibold text-sm hover:bg-white/10 transition-colors">
                  Back
                </button>
                <button onClick={goToConfirm} disabled={!payment}
                  className="flex-1 gradient-brand text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed text-sm">
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3 (rent): confirm ── */}
          {!done && step === 3 && isRent && (
            <ConfirmStep
              item={item}
              startDate={startDate}
              endDate={endDate}
              totalDays={totalDays}
              totalAmount={totalAmount}
              payment={payment}
              submitting={submitting}
              error={error}
              onBack={() => setStep(2)}
              onConfirm={handleConfirm}
            />
          )}

          {/* ── STEP 2 (sale): confirm ── */}
          {!done && selectedFlow && step === 2 && !isRent && (
            <ConfirmStep
              item={item}
              startDate={null}
              endDate={null}
              totalDays={null}
              totalAmount={totalAmount}
              payment={payment}
              submitting={submitting}
              error={error}
              onBack={() => setStep(1)}
              onConfirm={handleConfirm}
            />
          )}

        </div>
      </div>
    </div>
  );
}

/* ─── Payment step sub-component ──────────────────────────── */
function PaymentStep({ payment, setPayment, error }) {
  return (
    <div className="flex flex-col gap-3">
      {/* Cash on Delivery */}
      <button
        onClick={() => setPayment('cod')}
        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
          payment === 'cod'
            ? 'border-brand-400 bg-brand-500/10'
            : 'border-white/10 bg-white/3 hover:border-white/20'
        }`}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          payment === 'cod' ? 'gradient-brand' : 'bg-white/5'
        }`}>
          <Banknote size={18} className={payment === 'cod' ? 'text-white' : 'text-slate-400'} />
        </div>
        <div>
          <p className="text-white font-semibold text-sm">Cash on Delivery</p>
          <p className="text-slate-400 text-xs">Pay when you receive the item</p>
        </div>
        {payment === 'cod' && (
          <CheckCircle2 size={18} className="text-brand-400 ml-auto shrink-0" />
        )}
      </button>

      {/* UPI — disabled */}
      <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-white/5 bg-white/2 cursor-not-allowed opacity-60 relative overflow-hidden">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          <Smartphone size={18} className="text-slate-500" />
        </div>
        <div>
          <p className="text-slate-400 font-semibold text-sm">UPI</p>
          <p className="text-red-400 text-xs font-medium">⚠ This service is not available</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Confirm step sub-component ──────────────────────────── */
function ConfirmStep({ item, startDate, endDate, totalDays, totalAmount, payment, submitting, error, onBack, onConfirm }) {
  return (
    <div>
      <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
        <CheckCircle2 size={16} className="text-brand-400" /> Confirm Order
      </h2>
      <div className="glass rounded-xl p-4 space-y-3 mb-4">
        <Row label="Item"    value={item.title} />
        {startDate && endDate && (
          <>
            <Row label="From"  value={new Date(startDate).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} />
            <Row label="To"    value={new Date(endDate).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} />
            <Row label="Days"  value={`${totalDays} day${totalDays !== 1 ? 's' : ''}`} />
          </>
        )}
        <Row label="Payment" value={payment === 'cod' ? 'Cash on Delivery' : 'UPI'} />
        <div className="pt-2 border-t border-white/8 flex justify-between">
          <span className="text-slate-400 text-sm font-medium">Total Amount</span>
          <span className="text-brand-400 font-bold text-base">₹{totalAmount}</span>
        </div>
      </div>
      {error && (
        <p className="text-red-400 text-xs mb-3 flex items-center gap-1">
          <AlertCircle size={12}/>{error}
        </p>
      )}
      <div className="flex gap-3">
        <button onClick={onBack}
          className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-semibold text-sm hover:bg-white/10 transition-colors">
          Back
        </button>
        <button onClick={onConfirm} disabled={submitting}
          className="flex-1 gradient-brand text-white font-bold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2 text-sm">
          {submitting ? <><Loader2 size={15} className="animate-spin" /> Placing…</> : 'Confirm Order'}
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500 text-xs">{label}</span>
      <span className="text-slate-200 text-sm font-medium">{value}</span>
    </div>
  );
}
