import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, Building2, Users, FileText, MessageSquare,
  ClipboardList, Wrench, Star, Bell, LogOut, Menu, X, ChevronDown,
} from 'lucide-react';
import { roleLabel } from '../utils/format';

interface LayoutProps {
  children: React.ReactNode;
  page: string;
  setPage: (p: string) => void;
}

export default function Layout({ children, page, setPage }: LayoutProps) {
  const { currentUser, logout, notifications } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  if (!currentUser) return null;

  const unread = notifications.filter(n => !n.read && n.userId === currentUser.id);

  const isOwnerOrAdmin = currentUser.role === 'owner' || currentUser.role === 'admin';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'admin', 'tenant'] },
    { id: 'properties', label: 'Imóveis', icon: Building2, roles: ['owner', 'admin'] },
    { id: 'leases', label: 'Contratos', icon: FileText, roles: ['owner', 'admin', 'tenant'] },
    { id: 'bills', label: 'Contas', icon: ClipboardList, roles: ['owner', 'admin', 'tenant'] },
    { id: 'chat', label: 'Chat', icon: MessageSquare, roles: ['owner', 'admin', 'tenant'] },
    { id: 'inspections', label: 'Vistorias', icon: ClipboardList, roles: ['owner', 'admin', 'tenant'] },
    { id: 'repairs', label: 'Reparos', icon: Wrench, roles: ['owner', 'admin', 'tenant'] },
    { id: 'ratings', label: 'Avaliações', icon: Star, roles: ['owner', 'admin', 'tenant'] },
    { id: 'users', label: 'Usuários', icon: Users, roles: ['owner', 'admin'] },
  ].filter(item => item.roles.includes(currentUser.role));

  const NavContent = () => (
    <>
      <div className="p-6 border-b border-sky-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-400 flex items-center justify-center text-white font-bold text-lg">
            L
          </div>
          <div>
            <div className="text-white font-bold text-xl">Locare</div>
            <div className="text-sky-300 text-xs">Gestão de Locação</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setPage(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-900/30'
                  : 'text-sky-200 hover:bg-sky-700/50 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sky-700">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-sky-700/50">
          <div className="w-8 h-8 rounded-full bg-sky-400 flex items-center justify-center text-white font-bold text-sm">
            {currentUser.name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-medium truncate">{currentUser.name}</div>
            <div className="text-sky-300 text-xs">{roleLabel(currentUser.role)}</div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-sky-800 fixed inset-y-0 left-0 z-30">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex flex-col w-64 bg-sky-800 h-full">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-sky-300 hover:text-white">
              <X size={20} />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700">
            <Menu size={22} />
          </button>

          <h1 className="text-lg font-semibold text-gray-800 hidden lg:block">
            {navItems.find(n => n.id === page)?.label || 'Dashboard'}
          </h1>

          <div className="flex items-center gap-3 ml-auto">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setShowNotifs(!showNotifs); setShowUserMenu(false); }}
                className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <Bell size={20} />
                {unread.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unread.length}
                  </span>
                )}
              </button>
              {showNotifs && (
                <NotificationPanel notifications={notifications.filter(n => n.userId === currentUser.id)} onClose={() => setShowNotifs(false)} />
              )}
            </div>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifs(false); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700"
              >
                <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-sm">
                  {currentUser.name[0]}
                </div>
                <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate">{currentUser.name}</span>
                <ChevronDown size={16} />
              </button>
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="text-sm font-medium text-gray-900 truncate">{currentUser.name}</div>
                    <div className="text-xs text-gray-500">{roleLabel(currentUser.role)}</div>
                  </div>
                  <button
                    onClick={() => { logout(); setShowUserMenu(false); }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Sair
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function NotificationPanel({ notifications, onClose }: { notifications: any[]; onClose: () => void }) {
  const { markNotificationRead } = useApp();
  const sorted = [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);

  const typeColors: Record<string, string> = {
    info: 'bg-blue-100 text-blue-700',
    warning: 'bg-yellow-100 text-yellow-700',
    success: 'bg-green-100 text-green-700',
    error: 'bg-red-100 text-red-700',
  };

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <span className="font-semibold text-gray-800">Notificações</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-gray-400 text-sm">Nenhuma notificação</div>
        ) : sorted.map(n => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 ${!n.read ? 'bg-blue-50/50' : ''}`}
          >
            <div className="flex items-start gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${typeColors[n.type]}`}>
                {n.type === 'error' ? 'Alerta' : n.type === 'warning' ? 'Aviso' : n.type === 'success' ? 'OK' : 'Info'}
              </span>
              {!n.read && <span className="ml-auto w-2 h-2 bg-blue-500 rounded-full mt-1 flex-shrink-0" />}
            </div>
            <div className="text-sm font-medium text-gray-800 mt-1">{n.title}</div>
            <div className="text-xs text-gray-500 mt-0.5">{n.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
