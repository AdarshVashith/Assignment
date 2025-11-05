import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { swapsAPI } from '../api/client';
import { useState } from 'react';

interface Event {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  owner: { name: string };
}

interface User {
  name: string;
  email: string;
}

interface SwapRequest {
  id: string;
  status: string;
  mySlot: Event;
  theirSlot: Event;
  requester?: User;
  responder?: User;
}

export function RequestsPanel() {
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['swap-requests'],
    queryFn: () => swapsAPI.listRequests().then((res) => res),
  });

  const respondMutation = useMutation({
    mutationFn: ({ requestId, accept }: { requestId: string; accept: boolean }) =>
      swapsAPI.respondToRequest(requestId, accept),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swap-requests'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.error?.message || 'Failed to respond');
    },
  });

  const incoming = data?.incoming || [];
  const outgoing = data?.outgoing || [];

  return (
    <div className="space-y-6">
      {error && <div className="bg-red-100 text-red-700 p-3 rounded">{error}</div>}

      {/* Incoming Requests */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Incoming Requests</h2>

        {incoming.length === 0 ? (
          <p className="text-gray-500">No incoming swap requests</p>
        ) : (
          <div className="space-y-3">
            {incoming.map((req: SwapRequest) => (
              <div key={req.id} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-3">
                  <p className="text-sm text-gray-600 mb-1">
                    <strong>{req.requester?.name}</strong> wants to swap:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-blue-50 p-2 rounded">
                      <p className="font-semibold">They offer:</p>
                      <p>{req.mySlot?.title}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(req.mySlot?.startTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-green-50 p-2 rounded">
                      <p className="font-semibold">You give:</p>
                      <p>{req.theirSlot?.title}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(req.theirSlot?.startTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {req.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => respondMutation.mutate({ requestId: req.id, accept: true })}
                      disabled={respondMutation.isPending}
                      className="flex-1 bg-green-500 text-white py-2 rounded hover:bg-green-600 disabled:opacity-50"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => respondMutation.mutate({ requestId: req.id, accept: false })}
                      disabled={respondMutation.isPending}
                      className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {req.status !== 'PENDING' && (
                  <span
                    className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                      req.status === 'ACCEPTED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {req.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Outgoing Requests */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">My Requests</h2>

        {outgoing.length === 0 ? (
          <p className="text-gray-500">No outgoing swap requests</p>
        ) : (
          <div className="space-y-3">
            {outgoing.map((req: SwapRequest) => (
              <div key={req.id} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-3">
                  <p className="text-sm text-gray-600 mb-1">
                    Waiting for <strong>{req.responder?.name}</strong>'s response
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-blue-50 p-2 rounded">
                      <p className="font-semibold">You offer:</p>
                      <p>{req.mySlot?.title}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(req.mySlot?.startTime).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-green-50 p-2 rounded">
                      <p className="font-semibold">You want:</p>
                      <p>{req.theirSlot?.title}</p>
                      <p className="text-xs text-gray-600">
                        {new Date(req.theirSlot?.startTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                    req.status === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-800'
                      : req.status === 'ACCEPTED'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}