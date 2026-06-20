import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';

// Lazy load heavy page views to optimize production bundles (bundle splitting)
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks'));
const TaskDetails = lazy(() => import('./pages/TaskDetails'));
const CalendarView = lazy(() => import('./pages/CalendarView'));
const TeamView = lazy(() => import('./pages/TeamView'));
const SettingsView = lazy(() => import('./pages/SettingsView'));
const MembersView = lazy(() => import('./pages/MembersView'));
const TrashView = lazy(() => import('./pages/TrashView'));

// Premium dynamic view fallback spinner
const ViewLoader = () => (
  <div className="flex h-[60vh] w-full items-center justify-center bg-transparent">
    <div className="flex flex-col items-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-slate-200 border-t-primary-600 dark:border-slate-800 dark:border-t-primary-500"></div>
      <p className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest animate-pulse">Synchronizing Workspace...</p>
    </div>
  </div>
);

// Main Layout Wrapper for Authenticated Users
const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:flex-row overflow-hidden pb-[70px] md:pb-0">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header Action Navbar */}
        <Navbar />

        {/* Dynamic Pages Area */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Core Dashboard Route */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <Dashboard />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Tasks Workspace Route */}
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <Tasks />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Task Details Workspace Route */}
            <Route
              path="/task/:id"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <TaskDetails />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Calendar Workspace Route */}
            <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <CalendarView />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Team Workspace Route */}
            <Route
              path="/team"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <TeamView />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Members Workspace Route */}
            <Route
              path="/members"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <MembersView />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Trash Workspace Route */}
            <Route
              path="/trash"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <TrashView />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Settings Workspace Route */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Suspense fallback={<ViewLoader />}>
                      <SettingsView />
                    </Suspense>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
