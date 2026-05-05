import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ✅ Get user + role
  const { user, role } = useAuth();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* ✅ Pass user + role to Navbar */}
      <Navbar 
        onMenuToggle={() => setSidebarOpen((p) => !p)} 
        user={user} 
        role={role}
      />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main
        className="transition-all duration-300"
        style={{
          paddingTop: 'var(--nav-height)',
          paddingLeft: 0,
        }}
      >
        <div className="lg:ml-[240px]">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;