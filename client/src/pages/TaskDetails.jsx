import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { socket } from '../services/socket';
import { 
  ArrowLeft, Calendar, AlertCircle, PlusCircle, CheckCircle, Circle, 
  Trash2, FileText, Send, User, MessageSquare, Bug, CheckSquare, Clock, 
  Tag, ListTodo, Paperclip, AlertTriangle 
} from 'lucide-react';

const TaskDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Checklist input
  const [newSubTaskTitle, setNewSubTaskTitle] = useState('');

  // Comment/Activity input
  const [activityComment, setActivityComment] = useState('');
  const [activityType, setActivityType] = useState('commented');

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get(`/tasks/${id}`);
      setTask(data);
    } catch (err) {
      console.error('Fetch task details error:', err);
      setError('Could not retrieve task details. It may have been deleted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  // Sockets real-time updates sync
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdated = (updatedTask) => {
      if (updatedTask._id === id) {
        setTask(updatedTask);
      }
    };

    const handleTaskDeleted = (deletedTaskId) => {
      if (deletedTaskId === id) {
        alert('This task was moved to the trash bin by an administrator.');
        navigate('/tasks');
      }
    };

    socket.on('task_updated', handleTaskUpdated);
    socket.on('task_deleted', handleTaskDeleted);

    return () => {
      socket.off('task_updated', handleTaskUpdated);
      socket.off('task_deleted', handleTaskDeleted);
    };
  }, [id, navigate]);

  // Operations
  const handleStatusChange = async (newStatus) => {
    try {
      // Optimistic update
      setTask(prev => ({ ...prev, status: newStatus }));
      await api.put(`/tasks/${id}`, { status: newStatus });
      // Add status change activity log
      await api.post(`/tasks/${id}/activity`, {
        type: newStatus === 'completed' ? 'completed' : 'in_progress',
        activity: `Updated task status to: "${newStatus.replace('_', ' ')}"`,
      });
      fetchTaskDetails();
    } catch (err) {
      console.error('Status change error:', err);
      setError('Failed to update task status.');
      fetchTaskDetails();
    }
  };

  // Subtasks Checklist Toggles
  const handleToggleSubTask = async (subTaskId, currentCompleted) => {
    if (!task) return;
    
    try {
      const updatedSubTasks = task.subTasks.map(st => 
        st._id === subTaskId ? { ...st, isCompleted: !currentCompleted } : st
      );

      // Optimistic update
      setTask(prev => ({ ...prev, subTasks: updatedSubTasks }));

      await api.put(`/tasks/${id}`, { subTasks: updatedSubTasks });
      fetchTaskDetails();
    } catch (err) {
      console.error('Toggle subtask error:', err);
      setError('Failed to update subtask.');
      fetchTaskDetails();
    }
  };

  // Add new checklist subtask
  const handleAddSubTask = async (e) => {
    e.preventDefault();
    if (!newSubTaskTitle.trim()) return;

    try {
      setError('');
      await api.post(`/tasks/${id}/subtask`, {
        title: newSubTaskTitle.trim(),
        isCompleted: false,
      });
      setNewSubTaskTitle('');
      fetchTaskDetails();
    } catch (err) {
      console.error('Add subtask error:', err);
      setError('Failed to add subtask checklist item.');
    }
  };

  // Post comment/activity
  const handlePostActivity = async (e) => {
    e.preventDefault();
    if (!activityComment.trim()) return;

    try {
      setError('');
      await api.post(`/tasks/${id}/activity`, {
        type: activityType,
        activity: activityComment.trim(),
      });
      setActivityComment('');
      setActivityType('commented');
      fetchTaskDetails();
    } catch (err) {
      console.error('Post activity error:', err);
      setError('Failed to post activity feed comment.');
    }
  };

  const handleRemoveAssignee = async (memberId) => {
    if (!task) return;
    const memberName = task.team.find(m => m._id === memberId)?.name || 'Teammate';
    
    if (window.confirm(`Are you sure you want to remove ${memberName} from this task?`)) {
      try {
        setError('');
        const updatedTeamIds = task.team.filter(m => m._id !== memberId).map(m => m._id);

        // Optimistic UI update
        setTask(prev => ({
          ...prev,
          team: prev.team.filter(m => m._id !== memberId)
        }));

        await api.put(`/tasks/${id}`, { team: updatedTeamIds });

        // Add activity log about assignee removal
        await api.post(`/tasks/${id}/activity`, {
          type: 'in_progress',
          activity: `Removed assignee: "${memberName}"`,
        });

        fetchTaskDetails();
      } catch (err) {
        console.error('Remove assignee error:', err);
        setError('Failed to remove assignee from task.');
        fetchTaskDetails();
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'completed':
        return <CheckCircle size={14} className="text-emerald-500" />;
      case 'bug':
        return <Bug size={14} className="text-rose-500" />;
      case 'in_progress':
      case 'started':
        return <Clock size={14} className="text-indigo-500" />;
      case 'commented':
      default:
        return <MessageSquare size={14} className="text-primary-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary-600 dark:border-slate-800 dark:border-t-primary-500"></div>
          <p className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest animate-pulse">Loading Details...</p>
        </div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="p-6 md:p-8">
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 flex items-center gap-2">
          <AlertTriangle size={18} />
          <span>{error || 'Task details could not be found.'}</span>
        </div>
        <Link to="/tasks" className="inline-flex items-center gap-1.5 text-primary-500 hover:underline text-sm font-bold mt-4">
          <ArrowLeft size={16} />
          <span>Return to Workspace</span>
        </Link>
      </div>
    );
  }

  const { title, description, status, priority, dueDate, tag, team, subTasks, activities, assets, isTrashed } = task;

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      {/* Header Link Back */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 text-sm font-bold transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Workspace</span>
        </Link>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Task ID: #{task._id.substring(18)}</span>
      </div>

      {/* Task Details Title & Status selectors */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
              priority === 'high'
                ? 'badge-priority-high'
                : priority === 'low'
                ? 'badge-priority-low'
                : 'badge-priority-medium'
            }`}>
              {priority} Priority
            </span>
            {tag && tag !== 'None' && (
              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border border-purple-200 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20">
                {tag}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl mt-2 tracking-tight leading-tight">
            {title}
          </h1>
        </div>

        {/* Status Dropdown selector */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status:</span>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={isTrashed}
            className={`text-xs font-extrabold uppercase tracking-widest rounded-xl px-4 py-2 border outline-none cursor-pointer shadow-md transition-all ${
              status === 'completed'
                ? 'badge-completed'
                : status === 'in_progress'
                ? 'badge-progress'
                : 'badge-pending'
            }`}
          >
            <option value="pending">Pending / Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column (2/3 width) - Info, Subtasks, Assets */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Description Card */}
          <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4">
            <h3 className="font-extrabold text-slate-850 dark:text-slate-200 text-xs uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/60 pb-2 select-none">
              Task Details
            </h3>
            {description ? (
              <p className="text-sm text-slate-655 dark:text-slate-350 leading-relaxed whitespace-pre-line">
                {description}
              </p>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                No description provided for this task.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-2 text-xs">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-slate-400" />
                <span className="text-slate-400 font-medium">Due Date:</span>
                <span className="text-slate-700 dark:text-slate-300 font-bold">
                  {dueDate ? new Date(dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'No due date scheduled'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User size={14} className="text-slate-400" />
                <span className="text-slate-400 font-medium">Task Owner:</span>
                <span className="text-slate-700 dark:text-slate-300 font-bold">
                  {task.user?.name || 'Administrator'}
                </span>
              </div>
            </div>

            {/* Team Avatars */}
            <div className="border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-1 flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest select-none">Assigned Team Members</span>
              {team && team.length > 0 ? (
                <div className="flex flex-wrap gap-2.5 mt-1">
                  {team.map((m, idx) => {
                    if (!m || typeof m !== 'object' || !m.name) return null;
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-full px-3 py-1.5 text-xs shadow-sm">
                        <div className="h-5 w-5 rounded-full bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-extrabold text-[9px] flex items-center justify-center select-none shrink-0">
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-700 dark:text-slate-300">{m.name}</span>
                        <span className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">({m.role})</span>
                        
                        {/* Admin-only inline assignee removal close button */}
                        {user?.role === 'admin' && !isTrashed && (
                          <button
                            onClick={() => handleRemoveAssignee(m._id)}
                            className="ml-1 text-slate-450 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-850 h-4 w-4 rounded-full flex items-center justify-center transition-colors text-[14px] font-black leading-none"
                            title={`Remove ${m.name} from task`}
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-450 dark:text-slate-500 italic mt-0.5">Unassigned. No team members assigned yet.</p>
              )}
            </div>
          </div>

          {/* Subtasks Checklist tracker */}
          <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-2">
              <h3 className="font-extrabold text-slate-850 dark:text-slate-200 text-xs uppercase tracking-widest flex items-center gap-1.5 select-none">
                <ListTodo size={14} className="text-primary-500" />
                <span>Checklist Checklist</span>
              </h3>
              <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-900 rounded-full px-2 py-0.5 border">
                {subTasks.filter(st => st.isCompleted).length} / {subTasks.length} Done
              </span>
            </div>

            {/* Checklist lists */}
            <div className="flex flex-col gap-2">
              {subTasks.length === 0 ? (
                <p className="text-xs text-slate-450 dark:text-slate-500 italic py-2">No subtask checklist items added yet.</p>
              ) : (
                subTasks.map((st) => (
                  <div 
                    key={st._id} 
                    className="flex items-start gap-3 py-2 px-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 rounded-xl transition-all"
                  >
                    <button
                      onClick={() => handleToggleSubTask(st._id, st.isCompleted)}
                      disabled={isTrashed}
                      className="mt-0.5 text-slate-400 hover:text-primary-600 dark:text-slate-650 dark:hover:text-primary-400 transition-colors shrink-0"
                    >
                      {st.isCompleted ? (
                        <CheckCircle size={18} className="text-emerald-500 fill-emerald-500/10" />
                      ) : (
                        <Circle size={18} />
                      )}
                    </button>
                    <span className={`text-sm font-semibold leading-tight ${
                      st.isCompleted 
                        ? 'line-through text-slate-400 dark:text-slate-500' 
                        : 'text-slate-750 dark:text-slate-350'
                    }`}>
                      {st.title}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Add subtask inline form (Admins or assignees) */}
            {!isTrashed && (
              <form onSubmit={handleAddSubTask} className="flex gap-2 items-center mt-2">
                <input
                  type="text"
                  placeholder="➕ Write a new checklist step here..."
                  className="flex-1 neon-input py-2 text-xs font-semibold focus:ring-1"
                  value={newSubTaskTitle}
                  onChange={(e) => setNewSubTaskTitle(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={!newSubTaskTitle.trim()}
                  className="bg-primary-600 hover:bg-primary-500 disabled:bg-slate-200 dark:disabled:bg-slate-900 text-white disabled:text-slate-400 font-extrabold text-xs uppercase tracking-wider px-3.5 py-2.5 rounded-xl shadow-md transition-all shrink-0 select-none"
                >
                  Add Step
                </button>
              </form>
            )}
          </div>

          {/* Assets Gallery */}
          <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4">
            <h3 className="font-extrabold text-slate-850 dark:text-slate-200 text-xs uppercase tracking-widest flex items-center gap-1.5 select-none border-b border-slate-100 dark:border-slate-800/60 pb-2">
              <Paperclip size={14} className="text-primary-500" />
              <span>Project Assets</span>
            </h3>
            {assets && assets.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {assets.map((asset, idx) => (
                  <div key={idx} className="group border border-slate-200/50 dark:border-slate-800/60 rounded-xl overflow-hidden shadow-sm relative aspect-video flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-400">
                    <FileText size={28} className="stroke-1 group-hover:scale-105 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-500 mt-2 truncate w-full px-2 text-center uppercase tracking-wide">
                      File #{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Paperclip size={24} className="text-slate-300 dark:text-slate-700" />
                <p className="text-xs text-slate-450 dark:text-slate-500 italic mt-2">No attachments or assets uploaded to this task.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1/3 width) - Activities comment feed */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md flex flex-col gap-4 min-h-[480px]">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/60 pb-2 select-none">
              Activity & Comments Board
            </h3>

            {/* Comment timeliner */}
            <div className="flex-1 overflow-y-auto max-h-[450px] pr-1 flex flex-col gap-4 py-2 border-b border-slate-100 dark:border-slate-800/40 mb-2">
              {activities && activities.length > 0 ? (
                activities.map((act) => (
                  <div key={act._id} className="flex gap-2.5 items-start text-xs">
                    <div className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200/50 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-center shrink-0 shadow-sm mt-0.5 select-none">
                      {getActivityIcon(act.type)}
                    </div>
                    <div className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/30 rounded-xl p-3">
                      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-100/50 dark:border-slate-800/20 pb-1.5 mb-1.5">
                        <span className="font-extrabold text-slate-800 dark:text-slate-250 truncate">
                          {act.by?.name || 'Administrator'}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">
                          {formatDate(act.date)}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 font-semibold leading-relaxed break-words whitespace-pre-line">
                        {act.activity}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-450 dark:text-slate-500 italic select-none">
                  No activity comments logged yet. Start the conversation below!
                </div>
              )}
            </div>

            {/* Send Activity/Comment Form */}
            {!isTrashed && (
              <form onSubmit={handlePostActivity} className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest select-none">Add Activity Log</span>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="text-[10px] font-extrabold uppercase tracking-widest py-1 pl-2 pr-6 border neon-input rounded-lg cursor-pointer bg-white dark:bg-slate-950 max-w-[130px]"
                  >
                    <option value="commented">📝 Comment</option>
                    <option value="started">🚀 Started</option>
                    <option value="in_progress">⚙️ Progress</option>
                    <option value="bug">⚠️ Bug Alert</option>
                    <option value="completed">✅ Complete</option>
                  </select>
                </div>
                
                <div className="relative">
                  <textarea
                    rows="3"
                    placeholder="Write comments, activity notes, or updates..."
                    className="w-full neon-input py-2.5 text-xs font-semibold focus:ring-1 pr-11 resize-none h-20"
                    value={activityComment}
                    onChange={(e) => setActivityComment(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!activityComment.trim()}
                    className="absolute bottom-3 right-3 h-8 w-8 rounded-lg bg-primary-600 hover:bg-primary-500 disabled:bg-slate-100 dark:disabled:bg-slate-900 text-white disabled:text-slate-450 flex items-center justify-center shadow transition-all shrink-0"
                    title="Send Comment"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
