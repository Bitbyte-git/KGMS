import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Sidebar from '../components/navigation/Sidebar';
import Navbar from '../components/navigation/Navbar';
import Breadcrumbs from '../components/navigation/Breadcrumbs';
import GlobalSearchModal from '../components/navigation/GlobalSearchModal';
import { selectSidebarCollapsed } from '../store/slices/uiSlice';

export const AppLayout = () => {
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const isCollapsed = useSelector(selectSidebarCollapsed);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-brand-porcelain flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Layout */}
      <div
        className={`flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden transition-all duration-200 ${
          isCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[260px]'
        }`}
      >
        <Navbar onOpenSearch={() => setSearchModalOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto w-full min-w-0 overflow-x-hidden">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>

      {/* Global Search Dialog (Ctrl+K) */}
      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </div>
  );
};

export default AppLayout;
