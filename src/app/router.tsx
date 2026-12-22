import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { RoomDetailScreen } from '@/features/room/components/RoomDetailScreen';
import { RoomListScreen } from '@/features/room/components/RoomListScreen';

/**
 * Application router.
 * Renders the room list on "/" and the room detail screen on "/rooms/:roomId".
 * Unmatched paths fall back to the room list.
 */
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoomListScreen />} />
        <Route path="/rooms/:roomId" element={<RoomDetailScreen />} />
        <Route path="*" element={<RoomListScreen />} />
      </Routes>
    </BrowserRouter>
  );
}