import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  FileText,
  Axe,
  Truck,
  Ruler,
  Sprout,
  ShoppingCart,
  ChevronDown,
  ChevronRight,
  TreePine,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface SubMenu {
  label: string;
  path: string;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ElementType;
  children?: SubMenu[];
}

const menuItems: MenuItem[] = [
  {
    label: '工作台',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: '林班区划',
    path: '/compartment',
    icon: Map,
    children: [
      { label: '林班管理', path: '/compartment/list' },
      { label: '小班建档', path: '/compartment/sub-compartment' },
    ],
  },
  {
    label: '采伐设计',
    path: '/harvest-design',
    icon: FileText,
    children: [
      { label: '限额申报', path: '/harvest-design/quota' },
      { label: '蓄积测算', path: '/harvest-design/volume' },
      { label: '采伐方案', path: '/harvest-design/plan' },
    ],
  },
  {
    label: '伐区作业',
    path: '/felling',
    icon: Axe,
    children: [
      { label: '作业许可', path: '/felling/permit' },
      { label: '进度跟踪', path: '/felling/progress' },
      { label: '安全检查', path: '/felling/safety' },
    ],
  },
  {
    label: '集材运输',
    path: '/transport',
    icon: Truck,
    children: [
      { label: '运输调度', path: '/transport/schedule' },
      { label: '车辆管理', path: '/transport/vehicle' },
      { label: '运输记录', path: '/transport/record' },
    ],
  },
  {
    label: '检尺归楞',
    path: '/measurement',
    icon: Ruler,
    children: [
      { label: '检尺登记', path: '/measurement/register' },
      { label: '楞位管理', path: '/measurement/pile' },
      { label: '库存统计', path: '/measurement/stock' },
    ],
  },
  {
    label: '更新造林',
    path: '/reforestation',
    icon: Sprout,
    children: [
      { label: '造林计划', path: '/reforestation/plan' },
      { label: '苗木管理', path: '/reforestation/seedling' },
      { label: '抚育验收', path: '/reforestation/acceptance' },
    ],
  },
  {
    label: '木材销售',
    path: '/sales',
    icon: ShoppingCart,
    children: [
      { label: '销售订单', path: '/sales/order' },
      { label: '客户管理', path: '/sales/customer' },
      { label: '收款结算', path: '/sales/payment' },
    ],
  },
];

export default function Sidebar() {
  const { sidebarCollapsed } = useAppStore((state) => state.ui);
  const [openMenus, setOpenMenus] = useState<string[]>(['林班区划']);

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) =>
      prev.includes(label) ? prev.filter((m) => m !== label) : [...prev, label]
    );
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-screen bg-wood-50 border-r border-wood-200 transition-all duration-300 flex-shrink-0',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-wood-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center flex-shrink-0">
            <TreePine className="w-6 h-6 text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="animate-fade-in">
              <h1 className="text-forest-800 font-bold text-base leading-tight">
                青山林场
              </h1>
              <p className="text-wood-500 text-xs">采伐作业管理系统</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const hasChildren = item.children && item.children.length > 0;
          const isOpen = openMenus.includes(item.label);

          return (
            <div key={item.label}>
              {hasChildren ? (
                <button
                  onClick={() => !sidebarCollapsed && toggleMenu(item.label)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                    'text-wood-700 hover:bg-forest-50 hover:text-forest-700'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </>
                  )}
                </button>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-forest-600 text-white shadow-md shadow-forest-600/20'
                        : 'text-wood-700 hover:bg-forest-50 hover:text-forest-700'
                    )
                  }
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </NavLink>
              )}

              {hasChildren && isOpen && !sidebarCollapsed && (
                <div className="mt-1 ml-4 pl-4 border-l border-wood-200 space-y-0.5 animate-slide-in">
                  {item.children!.map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      className={({ isActive }) =>
                        cn(
                          'block px-3 py-2 rounded-lg text-sm transition-all',
                          isActive
                            ? 'bg-forest-50 text-forest-600 font-semibold'
                            : 'text-wood-600 hover:bg-wood-100 hover:text-wood-800'
                        )
                      }
                    >
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-wood-200">
        {!sidebarCollapsed && (
          <div className="bg-gradient-to-r from-forest-50 to-wood-50 rounded-lg p-3 text-xs text-wood-600">
            <p className="font-medium text-forest-700">系统版本</p>
            <p>v1.0.0 · 2026</p>
          </div>
        )}
      </div>
    </aside>
  );
}
