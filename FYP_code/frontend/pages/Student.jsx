import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlert } from '../context/AlertContext';

export default function Student({ setRole }) {
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  useEffect(() => {
    // Logout user (no movement detected)
    let timer;
    const logout = async () => {
      setRole(null);
      showAlert({ message: "You have been logged out due to inactivity.", type: "warning", duration: 10000 });
      navigate("/login");
    };

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(logout, 5 * 60 * 1000); // 5 minutes
    };

    const events = ['click', 'mousemove', 'keydown', 'scroll'];
    events.forEach(e => window.addEventListener(e, resetTimer));

    resetTimer();

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      clearTimeout(timer);
    };
  }, [navigate, showAlert, setRole]);

  return (
    <div className="min-h-screen bg-[var(--page-bg)] p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[var(--page-text)] mb-8">Student Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[var(--card-bg)] rounded-lg shadow p-6 border border-[var(--glass-border)] dark:border-white/5">
            <h2 className="text-lg font-semibold text-[var(--page-text)] mb-2">Enrolled Courses</h2>
            <p className="text-3xl font-bold text-primary-500">5</p>
          </div>

          <div className="bg-[var(--card-bg)] rounded-lg shadow p-6 border border-[var(--glass-border)] dark:border-white/5">
            <h2 className="text-lg font-semibold text-[var(--page-text)] mb-2">GPA</h2>
            <p className="text-3xl font-bold text-primary-600">3.85</p>
          </div>

          <div className="bg-[var(--card-bg)] rounded-lg shadow p-6 border border-[var(--glass-border)] dark:border-white/5">
            <h2 className="text-lg font-semibold text-[var(--page-text)] mb-2">Attendance</h2>
            <p className="text-3xl font-bold text-primary-500">92%</p>
          </div>
        </div>

        <div className="mt-8 bg-[var(--card-bg)] rounded-lg shadow p-6 border border-[var(--glass-border)] dark:border-white/5">
          <h2 className="text-xl font-semibold text-[var(--page-text)] mb-4">Recent Announcements</h2>
          <div className="space-y-4">
            <div className="border-l-4 border-primary-500 pl-4 py-2">
              <p className="text-[var(--page-text)]">New assignment posted in Data Structures course</p>
              <p className="text-sm text-[var(--text-muted)]">2 hours ago</p>
            </div>
            <div className="border-l-4 border-primary-400 pl-4 py-2">
              <p className="text-[var(--page-text)]">Midterm exam schedule announced</p>
              <p className="text-sm text-[var(--text-muted)]">1 day ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
