import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Link as LinkIcon, KeyRound } from 'lucide-react';
import api from '@/services/api';
import { Button } from '@/components/ui/button';
import ChangePasswordDialog from './ChangePasswordDialog';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <header className="bg-white border-b border-sky-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <img
                src="/icons/favicon.ico"
                alt="Logo"
                className=" object-contain"
              />
              <h1 className="text-xl font-bold tracking-tight text-zinc-900">IIS Link Manager</h1>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-sm font-medium text-zinc-900">{user?.userName}</span>
                <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">{user?.role}</span>
              </div>
              
              <ChangePasswordDialog 
                trigger={
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-zinc-500 hover:text-sky-600"
                    title="Đổi mật khẩu"
                  >
                    <KeyRound className="w-5 h-5" />
                  </Button>
                }
              />

              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout}
                className="text-zinc-500 hover:text-red-600"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      <footer className="bg-white border-t border-zinc-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-zinc-500">© 2026 Genbyte. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
