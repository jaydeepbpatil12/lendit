import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, LayoutGrid, ListChecks, Archive, Inbox } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinkCls = ({ isActive }) =>
  `flex items-center gap-1.5 text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}`;

const NavItem = ({ to, icon: Icon, label, end }) => (
  <NavLink to={to} className={navLinkCls} end={end}>
    {({ isActive }) => (
      <span className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5'}`}>
        {Icon && <Icon size={15} />} {label}
      </span>
    )}
  </NavLink>
);

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <header className="glass sticky top-0 z-50 px-6 py-3.5 flex items-center justify-between gap-4">
      {/* Logo */}
      <Link
        to="/"
        className="font-display font-bold text-xl gradient-text shrink-0"
      >
        LendIt
      </Link>

      {isAuthenticated ? (
        <>
          {/* Centre nav */}
          <nav className="flex items-center gap-1">
            <NavItem to="/"            label="Home"        end />
            <NavItem to="/passitdown"  label="PassItDown"  icon={LayoutGrid} />
            <NavItem to="/my-listings" label="My Listings" icon={ListChecks} />
            <NavItem to="/asks"        label="Asks"        icon={Inbox} />
            <NavItem to="/inventory"   label="Inventory"   icon={Archive} />
          </nav>

          {/* Right: profile avatar + logout */}
          <div className="flex items-center gap-2 shrink-0">
            <NavLink to="/profile" className={navLinkCls} title="Profile">
              {({ isActive }) => (
                <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="w-7 h-7 rounded-full object-cover border border-brand-500/40" />
                  ) : (
                    <div className="w-7 h-7 rounded-full gradient-brand flex items-center justify-center text-xs font-bold text-white">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm text-slate-300 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                </div>
              )}
            </NavLink>

            <button
              onClick={handleLogout}
              title="Log out"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center transition-all"
            >
              <LogOut size={15} />
            </button>
          </div>
        </>
      ) : (
        <nav className="flex items-center gap-1 ml-auto">
          <NavItem to="/" label="Home" end />
          <NavItem to="/login" label="Sign In / Sign Up" />
        </nav>
      )}
    </header>
  );
}
