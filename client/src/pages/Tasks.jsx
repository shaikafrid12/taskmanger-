import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { socket } from '../services/socket';
import { 
  Plus, Search, Layers, Activity, CheckCircle, Clock, 
  SlidersHorizontal, AlertCircle, LayoutGrid, Columns, PlusCircle, 
  Calendar, Edit, Trash2, ArrowRight, Eye, ListTodo, Paperclip 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const Tasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Dual View Mode: 'board' or 'list'
  const [viewMode, setViewMode] = useState('board');

  // Filtering states
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Quick Task Command input
  const [quickTitle, setQuickTitle] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Drag & Drop highlights
  const [activeDragColumn, setActiveDragColumn] = useState(null);

  // Fetch Tasks from server
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (tagFilter !== 'all') params.append('tag', tagFilter);
      if (searchQuery.trim()) params.append('search', searchQuery);
      params.append('sortBy', sortBy);

      const data = await api.get(`/tasks?${params.toString()}`);
      setTasks(data);
    } catch (err) {
      console.error('Fetch tasks error:', err);
      setError('Could not retrieve tasks. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, priorityFilter, tagFilter, searchQuery, sortBy]);

  // Real-time socket event synchronization
  useEffect(() => {
    if (!socket) return;

    const handleTaskCreated = (newTask) => {
      setTasks((prevTasks) => {
        if (prevTasks.some((t) => t._id === newTask._id)) return prevTasks;
        
        if (statusFilter !== 'all' && newTask.status !== statusFilter) return prevTasks;
        if (priorityFilter !== 'all' && newTask.priority !== priorityFilter) return prevTasks;
        if (tagFilter !== 'all' && newTask.tag !== tagFilter) return prevTasks;
        if (searchQuery.trim() && !newTask.title.toLowerCase().includes(searchQuery.toLowerCase())) return prevTasks;

        return [newTask, ...prevTasks];
      });
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prevTasks) => {
        const exists = prevTasks.some((t) => t._id === updatedTask._id);
        
        const matchesStatus = statusFilter === 'all' || updatedTask.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || updatedTask.priority === priorityFilter;
        const matchesTag = tagFilter === 'all' || updatedTask.tag === tagFilter;
        const matchesSearch = !searchQuery.trim() || updatedTask.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilters = matchesStatus && matchesPriority && matchesTag && matchesSearch;

        if (exists) {
          if (matchesFilters) {
            return prevTasks.map((t) => (t._id === updatedTask._id ? updatedTask : t));
          } else {
            return prevTasks.filter((t) => t._id !== updatedTask._id);
          }
        } else {
          if (matchesFilters) {
            return [updatedTask, ...prevTasks];
          }
          return prevTasks;
        }
      });
    };

    const handleTaskDeleted = (deletedTaskId) => {
      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== deletedTaskId));
    };

    socket.on('task_created', handleTaskCreated);
    socket.on('task_updated', handleTaskUpdated);
    socket.on('task_deleted', handleTaskDeleted);

    return () => {
      socket.off('task_created', handleTaskCreated);
      socket.off('task_updated', handleTaskUpdated);
      socket.off('task_deleted', handleTaskDeleted);
    };
  }, [statusFilter, priorityFilter, tagFilter, searchQuery]);

  // Operations
  const handleModalSubmit = async (taskData) => {
    try {
      if (selectedTask) {
        await api.put(`/tasks/${selectedTask._id}`, taskData);
      } else {
        await api.post('/tasks', taskData);
      }
      setIsModalOpen(false);
      setSelectedTask(null);
      fetchTasks();
    } catch (err) {
      console.error('Save task error:', err);
      setError('Could not process task. Please try again.');
    }
  };

  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    try {
      setError('');
      await api.post('/tasks', {
        title: quickTitle.trim(),
        status: 'pending',
        priority: 'medium',
        tag: 'None',
      });
      setQuickTitle('');
      fetchTasks();
    } catch (err) {
      console.error('Quick add task error:', err);
      setError('Could not create task. Please try again.');
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to move this task to the Trash Bin?')) {
      try {
        await api.put(`/tasks/${id}/trash`);
        fetchTasks();
      } catch (err) {
        console.error('Delete task error:', err);
        setError('Failed to delete task. Please try again.');
      }
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      setTasks((prevTasks) =>
        prevTasks.map((t) => (t._id === task._id ? { ...t, status: newStatus } : t))
      );
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      console.error('Status change error:', err);
      setError('Failed to update task status.');
      fetchTasks();
    }
  };

  // Drag and Drop handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnStatus) => {
    e.preventDefault();
    if (activeDragColumn !== columnStatus) {
      setActiveDragColumn(columnStatus);
    }
  };

  const handleDragLeave = () => {
    setActiveDragColumn(null);
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setActiveDragColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const taskToUpdate = tasks.find((t) => t._id === taskId);
    if (taskToUpdate && taskToUpdate.status !== targetStatus) {
      handleStatusChange(taskToUpdate, targetStatus);
    }
  };

  const handleOpenAddModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const getTasksByStatus = (statusVal) => {
    return tasks.filter((t) => t.status === statusVal);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      {/* Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight">
            Tasks Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your project checklists, schedule tasks, and track statuses in real-time.
          </p>
        </div>

        {/* View Switchers */}
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl bg-slate-200/60 p-1 dark:bg-slate-900 border border-slate-300/30 dark:border-slate-800/40">
            <button
              onClick={() => setViewMode('board')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'board'
                  ? 'bg-white text-primary-600 shadow-md dark:bg-slate-800 dark:text-primary-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              title="Board View (Kanban)"
            >
              <Columns size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-white text-primary-600 shadow-md dark:bg-slate-800 dark:text-primary-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              title="List View (Table)"
            >
              <LayoutGrid size={18} />
            </button>
          </div>

          {user?.role === 'admin' && (
            <button
              onClick={handleOpenAddModal}
              className="flex items-center justify-center gap-2 btn-gradient px-4 py-2.5 text-sm"
            >
              <Plus size={16} />
              <span>New Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Task input form (Only Admin) */}
      {user?.role === 'admin' && (
        <form onSubmit={handleQuickAddSubmit} className="relative group animate-fade-in">
          <div className="absolute inset-y-0 left-4 flex items-center text-primary-600 dark:text-primary-400 animate-pulse">
            <PlusCircle size={18} />
          </div>
          <input
            type="text"
            placeholder="⚡ Quick Task Command: Type a title here and hit Enter to instantly create..."
            className="w-full pl-11 pr-24 py-3.5 neon-input text-sm border-dashed border-primary-500/30 focus:border-solid font-medium"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
          />
          <div className="absolute inset-y-2 right-2 flex items-center">
            <button
              type="submit"
              disabled={!quickTitle.trim()}
              className="h-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold px-3.5 rounded-lg transition-colors border border-slate-300/30 dark:border-slate-700/60 uppercase tracking-wider"
            >
              Quick Add
            </button>
          </div>
        </form>
      )}

      {/* Filtering workspace panel */}
      <div className="glass-card p-4 flex flex-col gap-4 border border-slate-200 dark:border-slate-800/60 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex items-center flex-1">
          <span className="absolute left-4 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search tasks by title..."
            className="w-full pl-11 py-2.5 neon-input text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
          {/* Status Filter (Only in List view) */}
          {viewMode === 'list' && (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
              <span className="hidden text-xs font-bold text-slate-400 uppercase tracking-wider lg:inline">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2.5 pl-3 pr-8 neon-input text-sm cursor-pointer min-w-[120px]"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}

          {/* Priority */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="hidden text-xs font-bold text-slate-400 uppercase tracking-wider lg:inline">Priority</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="py-2.5 pl-3 pr-8 neon-input text-sm cursor-pointer min-w-[120px]"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Tag */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="hidden text-xs font-bold text-slate-400 uppercase tracking-wider lg:inline">Tag</span>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="py-2.5 pl-3 pr-8 neon-input text-sm cursor-pointer min-w-[120px]"
            >
              <option value="all">All Tags</option>
              <option value="None">None</option>
              <option value="Feature">Feature</option>
              <option value="Bug">Bug</option>
              <option value="Design">Design</option>
              <option value="Marketing">Marketing</option>
              <option value="Research">Research</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="hidden text-xs font-bold text-slate-400 uppercase tracking-wider lg:inline">Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-2.5 pl-3 pr-8 neon-input text-sm cursor-pointer min-w-[120px]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="dueDate">Due Date</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Views Panel */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="glass-card py-16 px-6 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-slate-800/80 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-600 mb-4">
            <SlidersHorizontal size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
            No matching tasks found
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm mt-1">
            Try adjusting your search filters or add a new task to get started.
          </p>
        </div>
      ) : viewMode === 'board' ? (
        /* ==================== BOARD VIEW (KANBAN) ==================== */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start flex-1 min-h-[500px]">
          {/* Pending */}
          <div 
            onDragOver={(e) => handleDragOver(e, 'pending')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'pending')}
            className={`flex flex-col gap-4 rounded-2xl p-4 bg-slate-100/50 dark:bg-slate-900/30 border-2 transition-all duration-200 min-h-[450px] ${
              activeDragColumn === 'pending'
                ? 'border-dashed border-amber-400/80 bg-amber-500/5 shadow-lg scale-[1.01]'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-2.5 select-none">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
                <h3 className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                  Todo
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {getTasksByStatus('pending').length}
                </span>
              </div>
            </div>
            
            <div className="flex flex-col gap-3.5 overflow-y-auto max-h-[600px] pr-1">
              {getTasksByStatus('pending').map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onDragStart={handleDragStart}
                  draggable={true}
                />
              ))}
            </div>
          </div>

          {/* In Progress */}
          <div 
            onDragOver={(e) => handleDragOver(e, 'in_progress')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'in_progress')}
            className={`flex flex-col gap-4 rounded-2xl p-4 bg-slate-100/50 dark:bg-slate-900/30 border-2 transition-all duration-200 min-h-[450px] ${
              activeDragColumn === 'in_progress'
                ? 'border-dashed border-indigo-400/80 bg-indigo-500/5 shadow-lg scale-[1.01]'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-2.5 select-none">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                <h3 className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                  In Progress
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {getTasksByStatus('in_progress').length}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3.5 overflow-y-auto max-h-[600px] pr-1">
              {getTasksByStatus('in_progress').map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onDragStart={handleDragStart}
                  draggable={true}
                />
              ))}
            </div>
          </div>

          {/* Completed */}
          <div 
            onDragOver={(e) => handleDragOver(e, 'completed')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'completed')}
            className={`flex flex-col gap-4 rounded-2xl p-4 bg-slate-100/50 dark:bg-slate-900/30 border-2 transition-all duration-200 min-h-[450px] ${
              activeDragColumn === 'completed'
                ? 'border-dashed border-emerald-400/80 bg-emerald-500/5 shadow-lg scale-[1.01]'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-2.5 select-none">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                  Completed
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {getTasksByStatus('completed').length}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3.5 overflow-y-auto max-h-[600px] pr-1">
              {getTasksByStatus('completed').map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onDragStart={handleDragStart}
                  draggable={true}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== LIST VIEW (TABLE) ==================== */
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800/60 shadow-md">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/60 text-[10px] font-black text-slate-400 uppercase tracking-widest select-none">
                  <th className="pb-3.5 pl-2">Task Name</th>
                  <th className="pb-3.5">Priority</th>
                  <th className="pb-3.5">Status</th>
                  <th className="pb-3.5">Assigned Team</th>
                  <th className="pb-3.5">Due Date</th>
                  <th className="pb-3.5">Subtasks Progress</th>
                  <th className="pb-3.5">Assets</th>
                  {user?.role === 'admin' && <th className="pb-3.5 pr-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/30">
                {tasks.map((task) => {
                  const totalSub = task.subTasks ? task.subTasks.length : 0;
                  const compSub = task.subTasks ? task.subTasks.filter(st => st.isCompleted).length : 0;
                  const ratio = totalSub > 0 ? (compSub / totalSub) * 100 : 0;
                  
                  return (
                    <tr key={task._id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                      {/* Name */}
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
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          className={`text-[10px] font-extrabold uppercase tracking-widest rounded-lg px-2 py-0.5 outline-none cursor-pointer border transition-colors ${
                            task.status === 'completed'
                              ? 'badge-completed'
                              : task.status === 'in_progress'
                              ? 'badge-progress'
                              : 'badge-pending'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>

                      {/* Assigned Team */}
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
                          <span className="text-[10px] text-slate-400 font-semibold select-none">Unassigned</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                      </td>

                      {/* Subtask ProgressBar */}
                      <td className="py-4">
                        {totalSub > 0 ? (
                          <div className="flex items-center gap-2 max-w-[130px]">
                            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden shadow-inner">
                              <div 
                                className="bg-primary-500 h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${ratio}%` }}
                              ></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 shrink-0">
                              {compSub}/{totalSub}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-350 dark:text-slate-650 font-medium select-none">No subtasks</span>
                        )}
                      </td>

                      {/* Assets */}
                      <td className="py-4">
                        {task.assets && task.assets.length > 0 ? (
                          <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-450 dark:text-slate-500">
                            <Paperclip size={11} className="text-primary-500" />
                            <span>{task.assets.length} Files</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-350 dark:text-slate-650 font-medium select-none">0 files</span>
                        )}
                      </td>

                      {/* Actions */}
                      {user?.role === 'admin' && (
                        <td className="py-4 pr-2 text-right">
                          <div className="flex items-center justify-end gap-1 select-none">
                            <button
                              onClick={() => handleOpenEditModal(task)}
                              className="p-1 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                              title="Edit Task"
                            >
                              <Edit size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                              title="Soft-Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Creation / Modification Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleModalSubmit}
        task={selectedTask}
      />
    </div>
  );
};

export default Tasks;
