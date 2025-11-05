import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventsAPI, swapsAPI } from '../api/client';

interface SwapRequestModalProps {
  theirSlotId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface Event {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status?: string;
}

export function SwapRequestModal({ theirSlotId, isOpen, onClose }: SwapRequestModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsAPI.list().then((res) => res.events),
    enabled: isOpen,
  });

  const swappableEvents = events.filter((e: Event) => e.status === 'SWAPPABLE');

  const createSwapMutation = useMutation({
    mutationFn: () => swapsAPI.createRequest(selectedSlotId, theirSlotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['swappable-slots'] });
      queryClient.invalidateQueries({ queryKey: ['swap-requests'] });
      setSelectedSlotId('');
      setError('');
      onClose();
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message || 'Failed to create swap request');
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotId) {
      setError('Please select a slot');
      return;
    }
    createSwapMutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Request Swap</h2>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Your Slot
            </label>

            {swappableEvents.length === 0 ? (
              <p className="text-gray-500">No SWAPPABLE slots available</p>
            ) : (
              <select
                value={selectedSlotId}
                onChange={(e) => setSelectedSlotId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a slot...</option>
                {swappableEvents.map((event: Event) => (
                  <option key={event.id} value={event.id}>
                    {event.title} - {new Date(event.startTime).toLocaleString()}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={createSwapMutation.isPending || !selectedSlotId}
              className="flex-1 bg-blue-500 text-white font-bold py-2 rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              {createSwapMutation.isPending ? 'Requesting...' : 'Request Swap'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-800 font-bold py-2 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}