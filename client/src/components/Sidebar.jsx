import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, LayoutDashboard, LogOut, Calendar, Users, Settings, ShieldCheck, Trash2 } from 'lucide-react';

const Sidebar = () => {
  const { logout, user } = useAuth();

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/' },
    { icon: <CheckSquare size={20} />, label: 'Tasks', path: '/tasks' },
    { icon: <Calendar size={20} />, label: 'Calendar', path: '/calendar' },
    { icon: <Users size={20} />, label: 'Team', path: '/team' },
    ...(user?.role === 'admin'
      ? [
          { icon: <ShieldCheck size={20} />, label: 'Members', path: '/members' },
          { icon: <Trash2 size={20} />, label: 'Trash Bin', path: '/trash' },
        ]
      : []),
    { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className="fixed bottom-0 left-0 z-20 flex h-[70px] w-full border-t border-slate-200 bg-white/80 backdrop-blur-lg px-4 dark:border-slate-800/80 dark:bg-slate-950/80 md:sticky md:top-0 md:h-screen md:w-64 md:flex-col md:border-r md:border-t-0 md:p-6 transition-all duration-300">
      
      {/* Sidebar Branding (Only on Desktop) */}
      <div className="hidden items-center gap-3 mb-8 md:flex">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-white shadow-md shadow-primary-500/20">
          <CheckSquare size={22} className="stroke-[2.5]" />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-300">
            TaskFlow
          </h1>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase -mt-0.5">
            MERN Premium
          </p>
        </div>
      </div>

      {/* Navigation items using NavLink */}
      <nav className="flex w-full items-center justify-around md:flex-col md:items-stretch md:justify-start md:gap-1.5 md:flex-1">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 relative group w-full justify-center md:justify-start ${
                isActive
                  ? 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-900/50 dark:hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`flex items-center shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors'}`}>
                  {item.icon}
                </span>
                <span className="hidden md:inline">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User profile section & Logout (Only Desktop) */}
      <div className="hidden border-t border-slate-100 pt-6 mt-auto dark:border-slate-800/60 md:block">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-600 font-bold dark:bg-primary-500/25 dark:text-primary-300">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
              {user?.email}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 font-semibold text-sm rounded-xl px-4 py-3 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200"
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>

      {/* Logout button (Only Mobile) */}
      <div className="flex items-center justify-center md:hidden">
        <button
          onClick={logout}
          className="flex h-10 w-10 items-center justify-center rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
          title="Log Out"
        >
          <LogOut size={20} />
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
