import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, AlertTriangle, ShieldCheck, ShieldAlert, CheckCircle, RotateCcw, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../services/api';
import TaskCard from '../components/TaskCard';

const TrashView = () => {
  const { user } = useAuth();
  const [trashedTasks, setTrashedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTrashedTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get('/tasks/trash/all');
      setTrashedTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch trashed tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchTrashedTasks();
    }
  }, [user]);

  const handleRestoreTask = async (taskId) => {
    try {
      setError('');
      setSuccess('');
      await api.put(`/tasks/${taskId}/restore`);
      setSuccess('Task successfully restored and moved back to active dashboard.');
      
      // Update local state directly
      setTrashedTasks(prev => prev.filter(t => t._id !== taskId));
      
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to restore task');
      setTimeout(() => setError(''), 4000);
    }
  };

  const handlePermanentDelete = async (taskId) => {
    if (!window.confirm('Are you absolutely sure you want to permanently delete this task? This action is irreversible.')) {
      return;
    }
    
    try {
      setError('');
      setSuccess('');
      await api.delete(`/tasks/${taskId}/permanent`);
      setSuccess('Task permanently purged from the database.');
      
      // Update local state directly
      setTrashedTasks(prev => prev.filter(t => t._id !== taskId));
      
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to delete task permanently');
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleEmptyTrash = async () => {
    if (trashedTasks.length === 0) return;
    if (!window.confirm('Purge all trashed tasks? This will permanently delete every item in the Trash Bin.')) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      
      // We can iterate and delete each permanently
      for (const t of trashedTasks) {
        await api.delete(`/tasks/${t._id}/permanent`);
      }
      
      setSuccess('All trashed tasks permanently purged.');
      setTrashedTasks([]);
      
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to empty Trash Bin');
      setTimeout(() => setError(''), 4000);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
        <div className="bg-rose-500/10 text-rose-500 p-4 rounded-full border border-rose-500/20 mb-4 animate-bounce-subtle">
          <ShieldAlert size={48} />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Access Restricted</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
          Only administrators are authorized to access the Trash Bin dashboard. Please return to the dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight flex items-center gap-2">
            <Trash2 className="text-rose-500" size={28} />
            <span>Trash Bin Dashboard</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review soft-deleted tasks. Restore them back to active workflows or purge them permanently.
          </p>
        </div>

        {trashedTasks.length > 0 && (
          <button
            onClick={handleEmptyTrash}
            className="rounded-xl border border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 font-bold px-4 py-2.5 text-xs dark:border-rose-900/40 dark:text-rose-450 dark:bg-rose-950/15 dark:hover:bg-rose-950/25 transition-all select-none self-start md:self-auto shrink-0"
          >
            Empty Trash Bin
          </button>
        )}
      </div>

      {/* Notifications */}
      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400 animate-fade-in flex items-center gap-2">
          <CheckCircle size={14} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450 animate-fade-in flex items-center gap-2">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-10 w-10 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-4 uppercase tracking-widest">Loading Trashed items...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trashedTasks.length === 0 ? (
            <div className="col-span-full glass-card border border-slate-200/50 dark:border-slate-800/30 p-12 text-center flex flex-col items-center justify-center my-6">
              <Trash2 size={40} className="text-slate-350 dark:text-slate-650 mb-3" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300">Trash Bin is Empty</h3>
              <p className="text-xs text-slate-450 dark:text-slate-500 mt-1 max-w-xs">
                There are no soft-deleted tasks in your workspace. Active deleted tasks will appear here.
              </p>
            </div>
          ) : (
            trashedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onRestore={handleRestoreTask}
                onPermanentDelete={handlePermanentDelete}
                onStatusChange={() => {}} // Disabled for trashed cards
                onEdit={() => {}} // Disabled for trashed cards
                onDelete={() => {}} // Disabled for trashed cards
                draggable={false}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default TrashView;
