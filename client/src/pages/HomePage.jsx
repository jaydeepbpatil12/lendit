import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef, useState } from 'react';
import api from '../utils/api';
import {
  ArrowRight, BookOpen, Cpu, Shirt, ShoppingBag,
  Users, Package, Building2, Repeat2, ShieldCheck, Zap
} from 'lucide-react';

const CATEGORIES = [
  { icon: BookOpen, label: 'Books' },
  { icon: Cpu,      label: 'Electronics' },
  { icon: Shirt,    label: 'Clothing' },
];

const TAG_FEATURES = [
  { icon: ShoppingBag, label: 'Buy', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  { icon: Package,     label: 'Sell', color: 'text-amber-400',   bg: 'bg-amber-400/10 border-amber-400/20' },
  { icon: Repeat2,     label: 'Rent', color: 'text-brand-400',   bg: 'bg-brand-400/10 border-brand-400/20' },
  { icon: ShieldCheck, label: 'Trusted',  color: 'text-accent-400', bg: 'bg-accent-400/10 border-accent-400/20' },
  { icon: Zap,         label: 'Instant',  color: 'text-rose-400',   bg: 'bg-rose-400/10 border-rose-400/20' },
  { icon: Users,       label: 'Campus-Only', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20' },
];

/** Animated count-up hook */
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);
  const frameRef = useRef(null);

  useEffect(() => {
    if (target === null || target === undefined) return;
    const start = Date.now();
    const animate = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return count;
}

/** Single animated stat card */
function StatItem({ icon: Icon, rawValue, label, loaded }) {
  const animated = useCountUp(loaded ? rawValue : null);
  const display = loaded ? `${animated.toLocaleString()}+` : null;

  return (
    <div className="flex flex-col items-center gap-2">
      <Icon size={22} className="text-brand-400" />
      {loaded ? (
        <p className="font-display text-2xl font-bold gradient-text">{display}</p>
      ) : (
        <div className="h-7 w-16 rounded-lg bg-white/10 animate-pulse mx-auto" />
      )}
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}


export default function HomePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: null, itemsListed: null, colleges: null });
  const [statsLoaded, setStatsLoaded] = useState(false);

  useEffect(() => {
    api.get('/items/stats')
      .then(({ data }) => {
        setStats(data);
        setStatsLoaded(true);
      })
      .catch(() => {
        // Fallback to reasonable placeholder values on error
        setStats({ students: 500, itemsListed: 1200, colleges: 10 });
        setStatsLoaded(true);
      });
  }, []);

  const STATS = [
    { icon: Users,     rawValue: stats.students,    label: 'Students' },
    { icon: Package,   rawValue: stats.itemsListed, label: 'Items Listed' },
    { icon: Building2, rawValue: stats.colleges,    label: 'Colleges' },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-x-hidden">

      {/* ── Ambient glows ── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/3 w-[500px] h-[500px] rounded-full bg-brand-600/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-accent-600/10 blur-[120px]" />
      </div>

      {/* ── Hero ── */}
      <section className="flex flex-col items-center justify-center text-center px-6 pt-20 pb-16 gap-6">
        <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-xs text-brand-400 font-medium mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          {user ? `Hey ${user.name?.split(' ')[0]}! Your campus marketplace is live 🎉` : 'Your hyper-local campus marketplace is live 🎉'}
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-extrabold text-white leading-none tracking-tight max-w-3xl">
          Don't let good <br />
          <span className="gradient-text">stuff gather dust</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-xl">
          LendIt is your hyper-local inter-college marketplace — buy, sell, and rent items with trusted students from your campus.
        </p>

        {/* Feature tags */}
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          {TAG_FEATURES.map(({ icon: Icon, label, color, bg }) => (
            <span key={label} className={`inline-flex items-center gap-1.5 border text-xs font-semibold px-3 py-1.5 rounded-full ${bg} ${color}`}>
              <Icon size={13} /> {label}
            </span>
          ))}
        </div>

        {/* CTA */}
        <Link
          to="/passitdown"
          className="mt-4 group relative inline-flex items-center gap-3 gradient-brand text-white font-display font-bold text-xl px-10 py-4 rounded-2xl
          hover:opacity-90 hover:scale-105 active:scale-100 transition-all duration-300 shadow-2xl shadow-brand-500/30"
        >
          <span>PassItDown</span>
          <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
          <span className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
        <p className="text-slate-500 text-sm">Browse all listings from your campus →</p>
      </section>


      {/* ── Category quick-links ── */}
      <section className="px-6 pb-12">
        <div className="max-w-2xl mx-auto grid grid-cols-3 gap-4">
          {CATEGORIES.map(({ icon: Icon, label }) => (
            <Link
              key={label}
              to={`/passitdown?category=${label}`}
              className="glass rounded-2xl p-5 flex flex-col items-center gap-3 hover:border-brand-500/40 hover:-translate-y-1 transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icon size={20} className="text-white" />
              </div>
              <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="px-6 pb-16">
        <div className="max-w-3xl mx-auto glass rounded-2xl p-8 grid grid-cols-3 gap-6 text-center">
          {STATS.map(({ icon, rawValue, label }) => (
            <StatItem key={label} icon={icon} rawValue={rawValue} label={label} loaded={statsLoaded} />
          ))}
        </div>
      </section>

    </div>
  );
}
