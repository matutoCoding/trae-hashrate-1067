import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  ChevronRight,
  User,
  LogOut,
  Settings,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function Header() {
  const sidebarCollapsed = useAppStore((state) => state.ui.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const breadcrumb = useAppStore((state) => state.breadcrumb);
  const user = useAppStore((state) => state.user);
  const notifications = useAppStore((state) => state.notifications);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-wood-200 flex items-center justify-between px-4 shadow-sm flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-wood-600 hover:bg-wood-100 hover:text-forest-600 transition-colors"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-5 h-5" />
          ) : (
            <PanelLeftClose className="w-5 h-5" />
          )}
        </button>

        <nav className="flex items-center text-sm text-wood-500">
          {breadcrumb.map((item, index) => (
            <div key={index} className="flex items-center">
              {index > 0 && <ChevronRight className="w-4 h-4 mx-2 text-wood-300" />}
              <span
                className={cn(
                  index === breadcrumb.length - 1
                    ? 'text-forest-700 font-medium'
                    : 'hover:text-forest-600 cursor-pointer'
                )}
              >
                {item.label}
              </span>
            </div>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-wood-400" />
          <input
            type="text"
            placeholder="搜索..."
            className="w-56 pl-9 pr-4 py-2 bg-wood-50 border border-wood-200 rounded-lg text-sm focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 transition-all placeholder:text-wood-400"
          />
        </div>

        <button className="relative w-10 h-10 rounded-lg flex items-center justify-center text-wood-600 hover:bg-wood-100 hover:text-forest-600 transition-colors">
          <Bell className="w-5 h-5" />
          {notifications > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
              {notifications > 9 ? '9+' : notifications}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-wood-100 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white font-semibold">
              <User className="w-5 h-5" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-wood-800 leading-tight">
                {user.name}
              </p>
              <p className="text-xs text-wood-500">{user.role}</p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-wood-200 py-2 animate-slide-up z-50">
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-wood-700 hover:bg-forest-50 hover:text-forest-700 transition-colors">
                <Settings className="w-4 h-4" />
                个人设置
              </button>
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                <LogOut className="w-4 h-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
