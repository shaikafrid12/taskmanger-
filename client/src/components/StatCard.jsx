import React from 'react';

const StatCard = ({ title, value, icon, percentage = 0, colorTheme }) => {
  
  const getThemeClasses = () => {
    switch (colorTheme) {
      case 'emerald':
        return {
          bg: 'hover:shadow-emerald-500/5 hover:border-emerald-500/20',
          iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
          bar: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]',
        };
      case 'indigo':
        return {
          bg: 'hover:shadow-indigo-500/5 hover:border-indigo-500/20',
          iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
          bar: 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.3)]',
        };
      case 'amber':
        return {
          bg: 'hover:shadow-amber-500/5 hover:border-amber-500/20',
          iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
          bar: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]',
        };
      case 'slate':
      default:
        return {
          bg: 'hover:shadow-primary-500/5 hover:border-primary-500/20',
          iconBg: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400',
          bar: 'bg-primary-500 shadow-[0_0_8px_rgba(139,92,246,0.3)]',
        };
    }
  };

  const themes = getThemeClasses();

  return (
    <div className={`glass-card p-5 flex flex-col gap-4 border border-slate-200 dark:border-slate-800/60 relative overflow-hidden glass-card-hover ${themes.bg}`}>
      
      {/* Icon & Count Title */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {title}
          </span>
          <span className="text-3xl font-extrabold text-slate-800 dark:text-white leading-tight">
            {value}
          </span>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${themes.iconBg}`}>
          {icon}
        </div>
      </div>

      {/* Progress Bar Indicators */}
      <div className="flex flex-col gap-1.5 mt-2">
        <div className="flex justify-between items-center text-[10px] font-bold tracking-wide uppercase text-slate-400 dark:text-slate-500">
          <span>Completion Rate</span>
          <span>{Math.round(percentage)}%</span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ${themes.bar}`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

    </div>
  );
};

export default StatCard;
