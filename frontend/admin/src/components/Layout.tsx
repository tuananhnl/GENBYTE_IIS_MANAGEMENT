import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Link as LinkIcon, 
  Users, 
  LogOut, 
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const sidebarItems = [
  { name: 'Danh sách Link', path: '/links', icon: LinkIcon },
  { name: 'Người dùng', path: '/users', icon: Users },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.role !== 'Admin') {
      // Must be Admin as per requirements
      // But for now let's just show a message or redirect if needed
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white text-zinc-500 flex flex-col border-r border-zinc-200 z-50"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3"
              >
                <img
                  src="/icons/favicon.ico"
                  alt="Logo"
                  className=" object-contain"
                />
                <span className="text-zinc-900 font-semibold tracking-tight">IIS Manager</span>
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                    : "hover:bg-zinc-100 hover:text-zinc-900"
                )}
              >
                <item.icon size={20} className={cn(isActive ? "text-white" : "text-zinc-400 group-hover:text-zinc-900")} />
                {isSidebarOpen && (
                  <span className="font-medium text-sm">{item.name}</span>
                )}
                {isSidebarOpen && isActive && (
                  <ChevronRight size={16} className="ml-auto opacity-50" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-xl bg-zinc-50 mb-4",
            !isSidebarOpen && "justify-center"
          )}>
            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-medium text-xs">
              {user.userCode.substring(0, 2).toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium text-zinc-900 truncate">{user.userName || user.userCode}</span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">{user.role}</span>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-3 text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium text-sm">Đăng xuất</span>}
          </Button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-bottom border-zinc-200 flex items-center px-8 justify-between shrink-0">
          <h1 className="text-xl font-semibold text-zinc-900">
            {sidebarItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
          </h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-zinc-500">
              Hệ thống quản lý IIS v1.0
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
};
