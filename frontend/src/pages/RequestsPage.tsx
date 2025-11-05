import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { RequestsPanel } from '../components/RequestsPanel';

export function RequestsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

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
              onClick={() => navigate('/dashboard')}
              className="text-blue-500 hover:underline"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/marketplace')}
              className="text-blue-500 hover:underline"
            >
              Marketplace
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
        <RequestsPanel />
      </main>
    </div>
  );
}