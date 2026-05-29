import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import TopBar from './TopBar';

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-surface-950 overflow-hidden" style={{ height: '100dvh', transition: 'background-color 0.2s ease' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 min-h-0 overflow-y-auto bg-gray-50 dark:bg-surface-950" style={{ transition: 'background-color 0.2s ease' }}>
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto pb-24 md:pb-8">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
