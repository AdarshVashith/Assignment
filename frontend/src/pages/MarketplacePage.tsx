import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth';
import { swapsAPI } from '../api/client';
import { SwapRequestModal } from '../components/SwapRequestModal';
import { useState } from 'react';

interface SlotWithOwner {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  owner: { name: string; email: string };
}

export function MarketplacePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: slots = [], isLoading } = useQuery({
    queryKey: ['swappable-slots'],
    queryFn: () => swapsAPI.listSwappableSlots().then((res) => res.slots),
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openSwapModal = (slotId: string) => {
    setSelectedSlotId(slotId);
    setIsModalOpen(true);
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
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">Available Slots</h2>

          {isLoading && <p className="text-center py-4">Loading slots...</p>}

          {!isLoading && slots.length === 0 && (
            <p className="text-gray-500 text-center py-8">No available slots in the marketplace</p>
          )}

          {!isLoading && slots.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {slots.map((slot: SlotWithOwner) => (
                <div key={slot.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  <h3 className="font-semibold text-lg mb-2">{slot.title}</h3>

                  <div className="text-sm text-gray-600 mb-3">
                    <p className="font-medium">By: {slot.owner.name}</p>
                    <p className="text-xs">{slot.owner.email}</p>
                  </div>

                  <div className="bg-blue-50 p-3 rounded mb-4">
                    <p className="text-xs text-gray-600">
                      <strong>Start:</strong> {new Date(slot.startTime).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600">
                      <strong>End:</strong> {new Date(slot.endTime).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => openSwapModal(slot.id)}
                    className="w-full bg-blue-500 text-white font-medium py-2 rounded hover:bg-blue-600 transition-colors"
                  >
                    Request Swap
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedSlotId && (
        <SwapRequestModal
          theirSlotId={selectedSlotId}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedSlotId(null);
          }}
        />
      )}
    </div>
  );
}