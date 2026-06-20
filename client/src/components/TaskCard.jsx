import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Edit, Trash2, CheckCircle, Circle, AlertCircle, RotateCcw, ShieldAlert, ListTodo, Paperclip } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange, onRestore, onPermanentDelete, onDragStart, draggable = false }) => {
  const { _id, title, description, status, priority, dueDate, tag, team, subTasks, assets, isTrashed } = task;
  const { user } = useAuth();

  const isCompleted = status === 'completed';

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Overdue check helper
  const checkIsOverdue = () => {
    if (!dueDate || isCompleted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    return taskDate < today;
  };

  const isOverdue = checkIsOverdue();

  const getPriorityClass = (pri) => {
    switch (pri) {
      case 'low':
        return 'badge-priority-low';
      case 'high':
        return 'badge-priority-high';
      case 'medium':
      default:
        return 'badge-priority-medium';
    }
  };

  const getTagClass = (t) => {
    switch (t) {
      case 'Bug':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';
      case 'Feature':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20';
      case 'Design':
        return 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20';
      case 'Marketing':
        return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20';
      case 'Research':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
      default:
        return 'hidden';
    }
  };

  // Subtask counts
  const totalSubtasks = subTasks ? subTasks.length : 0;
  const completedSubtasks = subTasks ? subTasks.filter(st => st.isCompleted).length : 0;

  return (
    <div
      draggable={draggable && !isTrashed}
      onDragStart={(e) => onDragStart && onDragStart(e, _id)}
      className={`glass-card p-5 flex flex-col gap-4 relative overflow-hidden group border transition-all duration-300 ${
        draggable && !isTrashed ? 'cursor-grab active:cursor-grabbing hover:scale-[1.01]' : ''
      } ${
        isCompleted
          ? 'border-emerald-100 dark:border-emerald-950/20 opacity-75 shadow-sm'
          : isOverdue
          ? 'border-rose-300 dark:border-rose-900/60 shadow-lg shadow-rose-500/5'
          : 'border-slate-200 dark:border-slate-800/60 shadow-md'
      }`}
    >
      {/* Decorative top priority/overdue indicator line */}
      <div
        className={`absolute top-0 left-0 right-0 h-[3px] transition-colors ${
          isOverdue
            ? 'bg-gradient-to-r from-rose-500 to-red-600 animate-pulse'
            : priority === 'high'
            ? 'bg-rose-500'
            : priority === 'medium'
            ? 'bg-blue-500'
            : 'bg-slate-400 dark:bg-slate-600'
        }`}
      ></div>

      {/* Header: Badges & Quick Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority */}
          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getPriorityClass(priority)}`}>
            {priority}
          </span>
          {/* Custom Category Tag */}
          {tag && tag !== 'None' && (
            <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getTagClass(tag)}`}>
              {tag}
            </span>
          )}
        </div>

        {/* Action controls (Only Admin or Task Creator gets access) */}
        {user?.role === 'admin' && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {isTrashed ? (
              /* Trashed Actions */
              <>
                <button
                  onClick={() => onRestore && onRestore(_id)}
                  className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  title="Restore Task"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  onClick={() => onPermanentDelete && onPermanentDelete(_id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  title="Delete Permanently"
                >
                  <ShieldAlert size={14} />
                </button>
              </>
            ) : (
              /* Dashboard Actions */
              <>
                <button
                  onClick={() => onEdit(task)}
                  className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  title="Edit Task"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => onDelete(_id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  title="Soft-Delete Task"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Body: Status checkbox & Title & Description */}
      <div className="flex gap-3 items-start flex-1">
        <button
          onClick={() => onStatusChange(task, isCompleted ? 'pending' : 'completed')}
          disabled={isTrashed}
          className="mt-0.5 text-slate-400 hover:text-primary-600 dark:text-slate-600 dark:hover:text-primary-400 transition-colors shrink-0"
        >
          {isCompleted ? (
            <CheckCircle size={20} className="text-emerald-500 fill-emerald-100 dark:fill-emerald-950/20" />
          ) : (
            <Circle size={20} />
          )}
        </button>

        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <h3 className={`font-bold text-base leading-snug truncate transition-all duration-200 ${
            isCompleted
              ? 'line-through text-slate-400 dark:text-slate-500'
              : 'text-slate-800 dark:text-slate-100'
          }`}>
            {title}
          </h3>
          {description && (
            <p className={`text-sm leading-relaxed line-clamp-2 ${
              isCompleted
                ? 'text-slate-400/80 dark:text-slate-500/80'
                : 'text-slate-500 dark:text-slate-400'
            }`}>
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Checklist (Subtasks) Tracker and Assignees List */}
      <div className="flex items-center justify-between border-t border-slate-100/50 pt-3 dark:border-slate-800/30">
        {/* Subtask count */}
        {totalSubtasks > 0 ? (
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <ListTodo size={12} className="text-primary-500" />
            <span>{completedSubtasks}/{totalSubtasks} Subtasks</span>
          </div>
        ) : (
          <div className="text-[10px] font-medium text-slate-350 dark:text-slate-600">No subtasks</div>
        )}

        {/* Assigned Teammate Initials Avatars (Overlapping!) */}
        {team && team.length > 0 && (
          <div className="flex -space-x-2.5 overflow-hidden">
            {team.map((m, idx) => {
              if (!m || typeof m !== 'object' || !m.name) return null;
              return (
                <div
                  key={idx}
                  className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-950 bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-extrabold text-[9px] flex items-center justify-center shadow"
                  title={`${m.name} (${m.role || 'user'})`}
                >
                  {m.name.charAt(0).toUpperCase()}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer: Due Date & Action status selector */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800/40 mt-auto">
        {/* Due Date & Alerts */}
        {dueDate ? (
          <div className={`flex items-center gap-1.5 text-xs font-semibold ${
            isOverdue
              ? 'text-rose-500 dark:text-rose-400 animate-pulse-subtle'
              : 'text-slate-400 dark:text-slate-500'
          }`}>
            {isOverdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
            <span>Due {formatDate(dueDate)}</span>
          </div>
        ) : (
          <div className="text-xs text-slate-300 dark:text-slate-600 font-medium">No due date</div>
        )}

        {/* Dynamic Status Dropdown */}
        {!isTrashed ? (
          <select
            value={status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            className={`text-xs font-semibold rounded-lg px-2.5 py-1 outline-none cursor-pointer border transition-colors ${
              status === 'completed'
                ? 'badge-completed'
                : status === 'in_progress'
                ? 'badge-progress'
                : 'badge-pending'
            }`}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        ) : (
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400 border border-rose-200/50 bg-rose-500/10 px-2 py-0.5 rounded-lg animate-pulse">
            Trashed
          </span>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
