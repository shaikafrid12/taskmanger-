import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Layers, Activity, CheckCircle, Clock, 
  Calendar, ArrowRight, UserPlus, AlertCircle, 
  ShieldAlert, Shield, ShieldCheck, User 
} from 'lucide-react';
import StatCard from '../components/StatCard';

const PriorityChart = ({ data }) => {
  const { low = 0, medium = 0, high = 0 } = data;
  const maxVal = Math.max(low, medium, high, 1);
  
  const chartHeight = 160;
  const chartWidth = 500;
  
  const priorities = [
    { label: 'Low', count: low, color: '#64748b', gradientId: 'lowGrad' },
    { label: 'Medium', count: medium, color: '#3b82f6', gradientId: 'medGrad' },
    { label: 'High', count: high, color: '#f43f5e', gradientId: 'highGrad' },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest">
          Priority Distribution
        </h3>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          Workspace Load
        </span>
      </div>
      
      <div className="relative w-full overflow-x-auto select-none">
        <svg viewBox={`0 0 ${chartWidth} 240`} className="w-full min-w-[320px] h-auto transition-all duration-300">
          <defs>
            <linearGradient id="lowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.85"/>
              <stop offset="100%" stopColor="#64748b" stopOpacity="0.4"/>
            </linearGradient>
            <linearGradient id="medGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.85"/>
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.4"/>
            </linearGradient>
            <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.85"/>
              <stop offset="100%" stopColor="#be123c" stopOpacity="0.4"/>
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = 30 + chartHeight * (1 - ratio);
            const val = Math.round(maxVal * ratio);
            return (
              <g key={idx} className="opacity-40 dark:opacity-20">
                <line x1="50" y1={y} x2={chartWidth - 20} y2={y} stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
                <text x="35" y={y + 4} fill="#64748b" className="text-[10px] font-bold" textAnchor="end">{val}</text>
              </g>
            );
          })}
          
          {/* Bars */}
          {priorities.map((item, idx) => {
            const barWidth = 60;
            const x = 90 + idx * 140;
            const barHeight = (item.count / maxVal) * chartHeight;
            const y = 30 + chartHeight - barHeight;
            
            return (
              <g key={idx} className="group cursor-pointer">
                {/* Background Hover Area */}
                <rect x={x - 10} y="15" width={barWidth + 20} height={chartHeight + 25} rx="12" fill="transparent" className="hover:fill-slate-100/50 dark:hover:fill-slate-900/30 transition-colors duration-200" />
                
                {/* Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 4)}
                  rx="8"
                  fill={`url(#${item.gradientId})`}
                  className="transition-all duration-500 ease-out"
                />
                
                {/* Hover outline */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 4)}
                  rx="8"
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="1.5"
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                />
                
                {/* Count overlay */}
                <text
                  x={x + barWidth / 2}
                  y={y - 8}
                  fill={item.color}
                  textAnchor="middle"
                  className="text-xs font-black opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  {item.count}
                </text>
                
                {/* Label */}
                <text
                  x={x + barWidth / 2}
                  y={210}
                  fill="#64748b"
                  textAnchor="middle"
                  className="text-xs font-bold uppercase tracking-widest dark:fill-slate-400"
                >
                  {item.label}
                </text>
                
                {/* Bottom count details */}
                <text
                  x={x + barWidth / 2}
                  y={226}
                  fill="#94a3b8"
                  textAnchor="middle"
                  className="text-[10px] font-semibold dark:fill-slate-500"
                >
                  {item.count} tasks
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get('/tasks/dashboard/metrics');
      setMetrics(data);
    } catch (err) {
      console.error('Fetch dashboard metrics error:', err);
      setError('Could not retrieve dashboard statistics. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary-600 dark:border-slate-800 dark:border-t-primary-500"></div>
          <p className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest animate-pulse">Syncing Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-6 md:p-8">
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error || 'An unexpected error occurred.'}</span>
        </div>
      </div>
    );
  }

  const { statusCounts, priorityCounts, recentTasks, recentUsers } = metrics;
  
  // Percentages computation
  const totalCount = statusCounts.total || 0;
  const completedCount = statusCounts.completed || 0;
  const progressCount = statusCounts.in_progress || 0;
  const pendingCount = statusCounts.pending || 0;

  const completionRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const progressRate = totalCount > 0 ? (progressCount / totalCount) * 100 : 0;
  const pendingRate = totalCount > 0 ? (pendingCount / totalCount) * 100 : 0;

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      {/* Top Banner Grid */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight leading-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Hi {user?.name}, welcome back! Check your workspace status and recent activity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/tasks"
            className="flex items-center justify-center gap-2 btn-gradient px-4 py-2.5 text-sm"
          >
            <span>Go to Tasks Workspace</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Statistics Dashboard Panel */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={totalCount}
          icon={<Layers size={22} />}
          percentage={completionRate}
          colorTheme="slate"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingCount}
          icon={<Clock size={22} />}
          percentage={pendingRate}
          colorTheme="amber"
        />
        <StatCard
          title="In Progress"
          value={progressCount}
          icon={<Activity size={22} />}
          percentage={progressRate}
          colorTheme="indigo"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          icon={<CheckCircle size={22} />}
          percentage={completionRate}
          colorTheme="emerald"
        />
      </div>

      {/* Graphs and Users Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Priority SVG Graph Panel */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 lg:col-span-2 shadow-md flex items-center justify-center">
          <PriorityChart data={priorityCounts} />
        </div>

        {/* Recent Registered Workspace Members */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest">
              Workspace Members
            </h3>
            {user?.role === 'admin' && (
              <Link 
                to="/members" 
                className="text-[10px] text-primary-600 dark:text-primary-400 font-extrabold uppercase hover:underline flex items-center gap-1"
              >
                <UserPlus size={12} />
                <span>Manage</span>
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-3.5">
            {recentUsers.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-450 dark:text-slate-500">
                No users found.
              </div>
            ) : (
              recentUsers.map((u) => {
                const isAdmin = u.role === 'admin';
                return (
                  <div key={u._id} className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-full text-white font-extrabold text-xs flex items-center justify-center shadow-md select-none shrink-0 ${
                      isAdmin 
                        ? 'bg-gradient-to-tr from-primary-600 to-indigo-600' 
                        : 'bg-gradient-to-tr from-slate-500 to-slate-700'
                    }`}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate leading-snug flex items-center gap-1.5">
                        <span className="truncate">{u.name}</span>
                        {isAdmin && <Shield size={12} className="text-primary-500 shrink-0" />}
                      </h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate -mt-0.5">
                        {u.email}
                      </p>
                    </div>
                    <span className={`text-[8px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${
                      u.isActive 
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400' 
                        : 'border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450'
                    }`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Tasks Grid List (Table Format) */}
      <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3">
          <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest">
            Recent Activity Tasks
          </h3>
          <Link
            to="/tasks"
            className="text-[10px] text-primary-600 dark:text-primary-400 font-extrabold uppercase hover:underline flex items-center gap-0.5"
          >
            <span>View All Tasks</span>
            <ArrowRight size={10} />
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="text-center py-12 text-sm text-slate-450 dark:text-slate-500">
            No active tasks found. Create a task in the tasks workspace to see it listed here!
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/60 text-[10px] font-black text-slate-400 uppercase tracking-widest select-none">
                  <th className="pb-3.5 pl-2">Task Title</th>
                  <th className="pb-3.5">Priority</th>
                  <th className="pb-3.5">Status</th>
                  <th className="pb-3.5">Assigned Team</th>
                  <th className="pb-3.5">Created At</th>
                  <th className="pb-3.5 pr-2 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/30">
                {recentTasks.map((task) => {
                  const isCompleted = task.status === 'completed';
                  return (
                    <tr key={task._id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                      {/* Title */}
                      <td className="py-4 pl-2 font-bold text-sm text-slate-800 dark:text-slate-200">
                        <Link to={`/task/${task._id}`} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                          {task.title}
                        </Link>
                      </td>
                      
                      {/* Priority */}
                      <td className="py-4">
                        <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border select-none ${
                          task.priority === 'high'
                            ? 'badge-priority-high'
                            : task.priority === 'low'
                            ? 'badge-priority-low'
                            : 'badge-priority-medium'
                        }`}>
                          {task.priority}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4">
                        <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border select-none ${
                          task.status === 'completed'
                            ? 'badge-completed'
                            : task.status === 'in_progress'
                            ? 'badge-progress'
                            : 'badge-pending'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Team */}
                      <td className="py-4">
                        {task.team && task.team.length > 0 ? (
                          <div className="flex -space-x-2 overflow-hidden">
                            {task.team.map((m, idx) => {
                              if (!m || typeof m !== 'object' || !m.name) return null;
                              return (
                                <div
                                  key={idx}
                                  className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-950 bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-extrabold text-[9px] flex items-center justify-center shadow select-none"
                                  title={m.name}
                                >
                                  {m.name.charAt(0).toUpperCase()}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium select-none">Unassigned</span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {formatDate(task.createdAt)}
                      </td>

                      {/* Link Details */}
                      <td className="py-4 pr-2 text-right">
                        <Link
                          to={`/task/${task._id}`}
                          className="inline-flex items-center justify-center h-7 w-7 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-lg transition-all"
                          title="Open Detailed View"
                        >
                          <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
