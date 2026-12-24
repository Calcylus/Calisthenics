import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="offline-bar" role="status" aria-live="polite">
      <WifiOff size={15} />
      <span>Offline mode — workouts and saved progress remain available.</span>
    </div>
  );
}
