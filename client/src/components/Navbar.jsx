import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Wifi, WifiOff, Bell, Trash2, Plus, Edit, Info, Check } from 'lucide-react';
import { socket } from '../services/socket';

const Navbar = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSynced, setIsSynced] = useState(socket.connected);
  
  // Active notifications state
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('taskflow_notifications');
    return saved ? JSON.parse(saved) : [
      { id: 'init-1', text: 'Welcome to TaskFlow! Live team logs and status changes appear here.', time: 'Just now', read: false, type: 'info' }
    ];
  });
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('taskflow_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    const handleConnect = () => setIsSynced(true);
    const handleDisconnect = () => setIsSynced(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Socket Event Notification Handlers
    const handleTaskCreated = (task) => {
      if (!task) return;
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const newNotif = {
        id: `created-${Date.now()}`,
        text: `New Task "${task.title || 'Untitled'}" created by ${task.user?.name || 'Admin'}.`,
        time: timeStr,
        read: false,
        type: 'create'
      };
      setNotifications(prev => [newNotif, ...prev]);
    };

    const handleTaskUpdated = (task) => {
      if (!task) return;
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      
      let notifText = `Task "${task.title || 'Untitled'}" was updated.`;
      let notifType = 'update';

      if (task.activities && task.activities.length > 0) {
        const latestActivity = task.activities[task.activities.length - 1];
        const actionText = latestActivity.activity || 'updated task details';
        notifText = `"${task.title || 'Untitled'}": ${actionText}`;

        if (latestActivity.type === 'bug') {
          notifType = 'delete';
        } else if (latestActivity.type === 'completed' || task.status === 'completed') {
          notifType = 'create';
        }
      } else if (task.status) {
        notifText = `Task "${task.title || 'Untitled'}" status updated to "${task.status.replace('_', ' ')}".`;
      }

      const newNotif = {
        id: `updated-${Date.now()}`,
        text: notifText,
        time: timeStr,
        read: false,
        type: notifType
      };
      setNotifications(prev => [newNotif, ...prev]);
    };

    const handleTaskDeleted = (deletedTaskId) => {
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const newNotif = {
        id: `deleted-${Date.now()}`,
        text: `A workspace task was moved to the Trash Bin.`,
        time: timeStr,
        read: false,
        type: 'delete'
      };
      setNotifications(prev => [newNotif, ...prev]);
    };

    socket.on('task_created', handleTaskCreated);
    socket.on('task_updated', handleTaskUpdated);
    socket.on('task_deleted', handleTaskDeleted);

    // Initial check
    setIsSynced(socket.connected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('task_created', handleTaskCreated);
      socket.off('task_updated', handleTaskUpdated);
      socket.off('task_deleted', handleTaskDeleted);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleToggleRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'create':
        return <Plus size={12} className="text-emerald-500" />;
      case 'update':
        return <Edit size={12} className="text-blue-500" />;
      case 'delete':
        return <Trash2 size={12} className="text-rose-500" />;
      case 'info':
      default:
        return <Info size={12} className="text-primary-500" />;
    }
  };

  const getNotifBorder = (type) => {
    switch (type) {
      case 'create':
        return 'border-l-emerald-500';
      case 'update':
        return 'border-l-blue-500';
      case 'delete':
        return 'border-l-rose-500';
      case 'info':
      default:
        return 'border-l-primary-500';
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-100 bg-white/70 backdrop-blur-md px-6 dark:border-slate-800/40 dark:bg-slate-950/70 transition-all duration-300 relative z-30 shrink-0">
      
      {/* Welcome Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white md:text-xl">
          Workspace Dashboard
        </h2>
        <p className="hidden text-xs font-medium text-slate-400 dark:text-slate-500 md:block">
          Welcome back, {user?.name}! Keep tracking your goals.
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-4 relative">
        
        {/* Real-time Socket Sync Badge */}
        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
          isSynced 
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
            : 'bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
        }`}>
          <span className="relative flex h-2 w-2">
            {isSynced && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isSynced ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          </span>
          <span className="hidden sm:inline">
            {isSynced ? 'Live Synced' : 'Offline'}
          </span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all duration-200"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun size={18} className="animate-fade-in text-amber-400" />
          ) : (
            <Moon size={18} className="animate-fade-in text-indigo-600" />
          )}
        </button>

        {/* Notifications Icon with active dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl border bg-white text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 transition-all duration-200 ${
              dropdownOpen 
                ? 'border-primary-500 dark:border-primary-500 ring-2 ring-primary-500/25' 
                : 'border-slate-200 dark:border-slate-800'
            }`}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[8px] font-extrabold text-white ring-2 ring-white dark:ring-slate-950 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Premium Opaque Notifications Dropdown (Blocks scrolling background text for perfect readability) */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 sm:w-[350px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-4 z-50 flex flex-col gap-3 max-h-[420px] overflow-hidden animate-slide-up">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/40 pb-2.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">Team Updates</h3>
                  {unreadCount > 0 && (
                    <span className="text-[9px] font-extrabold bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 px-1.5 py-0.5 rounded-full border border-primary-200/50">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] font-bold text-primary-650 hover:text-primary-750 dark:text-primary-400 dark:hover:text-primary-350 transition-colors"
                  >
                    Mark read
                  </button>
                )}
              </div>

              {/* Body: Notifications Scroll Panel */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 my-1 min-h-[100px]">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Bell size={24} className="text-slate-300 dark:text-slate-750 mb-2" />
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic">No notifications logs</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleToggleRead(n.id)}
                      className={`flex gap-2.5 p-2.5 rounded-xl border border-l-[3.5px] transition-all cursor-pointer select-none text-[11px] ${getNotifBorder(n.type)} ${
                        n.read
                          ? 'bg-white/40 border-slate-100 dark:bg-slate-900/10 dark:border-slate-800/20 text-slate-450 dark:text-slate-500'
                          : 'bg-primary-50/20 border-primary-100 text-slate-700 dark:bg-primary-950/5 dark:border-primary-900/20 dark:text-slate-350 shadow-sm'
                      }`}
                    >
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/30">
                        {getNotifIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <p className={`leading-relaxed ${!n.read ? 'font-bold' : 'font-medium'}`}>{n.text}</p>
                        <span className="text-[8px] font-semibold text-slate-400 mt-0.5">{n.time}</span>
                      </div>
                      {!n.read && (
                        <div className="h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0 self-center"></div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="border-t border-slate-100 dark:border-slate-800/40 pt-2.5 flex justify-end shrink-0">
                  <button
                    onClick={handleClearAll}
                    className="flex items-center gap-1 text-[10px] font-bold text-rose-500 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 size={11} />
                    <span>Clear All</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
