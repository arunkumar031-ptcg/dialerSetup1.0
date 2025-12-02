import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CallControlModal } from './CallControlModal';
import { useAppSelector } from '@/store/hooks';

export const Layout = () => {
  const { activeCall } = useAppSelector(state => state.calls);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
      {activeCall && <CallControlModal />}
    </div>
  );
};
