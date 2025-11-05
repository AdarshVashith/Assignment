import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { EventForm } from '../components/EventForm';
import { EventList } from '../components/EventList';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [showForm, setShowForm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">SlotSwapper</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Welcome, {user?.name}!</span>
            <button
              onClick={() => navigate('/marketplace')}
              className="text-blue-500 hover:underline"
            >
              Marketplace
            </button>
            <button
              onClick={() => navigate('/requests')}
              className="text-blue-500 hover:underline"
            >
              Requests
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Event Form */}
          <div className="lg:col-span-1">
            <button
              onClick={() => setShowForm(!showForm)}
              className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 mb-4"
            >
              {showForm ? 'Hide Form' : 'Create Event'}
            </button>
            {showForm && (
              <EventForm
                onSuccess={() => {
                  setShowForm(false);
                }}
              />
            )}
          </div>

          {/* Events List */}
          <div className="lg:col-span-2">
            <EventList />
          </div>
        </div>
      </main>
    </div>
  );
}