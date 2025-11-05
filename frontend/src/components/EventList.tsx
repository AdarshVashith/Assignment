import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventsAPI } from '../api/client';
import { useState } from 'react';

interface Event {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: 'BUSY' | 'SWAPPABLE' | 'SWAP_PENDING';
}

export function EventList() {
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsAPI.list().then((res) => res.events),
  });

  const toggleSwappableMutation = useMutation({
    mutationFn: async (event: Event) => {
      const newStatus = event.status === 'SWAPPABLE' ? 'BUSY' : 'SWAPPABLE';
      return eventsAPI.update(event.id, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message || 'Failed to update event');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId: string) => eventsAPI.delete(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message || 'Failed to delete event');
    },
  });

  const events = data || [];

  if (isLoading) return <div className="text-center py-4">Loading events...</div>;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">My Events</h2>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      {events.length === 0 ? (
        <p className="text-gray-500">No events yet. Create one to get started!</p>
      ) : (
        <div className="space-y-3">
          {events.map((event: Event) => (
            <div key={event.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{event.title}</h3>
                <p className="text-sm text-gray-600">
                  {new Date(event.startTime).toLocaleString()} -{' '}
                  {new Date(event.endTime).toLocaleTimeString()}
                </p>
                <span
                  className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                    event.status === 'BUSY'
                      ? 'bg-red-100 text-red-800'
                      : event.status === 'SWAPPABLE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {event.status}
                </span>
              </div>
              <div className="flex gap-2">
                {event.status !== 'SWAP_PENDING' && (
                  <button
                    onClick={() => toggleSwappableMutation.mutate(event)}
                    disabled={toggleSwappableMutation.isPending}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
                  >
                    {event.status === 'SWAPPABLE' ? 'Mark Busy' : 'Make Swappable'}
                  </button>
                )}
                <button
                  onClick={() => deleteMutation.mutate(event.id)}
                  disabled={deleteMutation.isPending}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}