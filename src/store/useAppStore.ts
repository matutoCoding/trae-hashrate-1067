// Zustand 全局状态管理

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Compartment,
  SubCompartment,
  HarvestQuota,
  VolumeCalculate,
  MarkedTree,
  CuttingRecord,
  SkiddingRoad,
  DispatchOrder,
  ScalingRecord,
  Yard,
  SiteCleaning,
  Planting,
  SalesOrder,
  DashboardStats,
} from '@/types';
import { generateId, formatDate, findIndexById } from '@/utils/helpers';
import { mockInitialData } from '@/data/mockData';

// 面包屑项
interface BreadcrumbItem {
  label: string;
  path?: string;
}

// 用户信息
interface UserInfo {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  department: string;
}

// UI状态
interface UIState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
}

// 业务数据类型
interface AppData {
  compartments: Compartment[];
  subCompartments: SubCompartment[];
  harvestQuotas: HarvestQuota[];
  volumeCalculates: VolumeCalculate[];
  markedTrees: MarkedTree[];
  cuttingRecords: CuttingRecord[];
  skiddingRoads: SkiddingRoad[];
  dispatchOrders: DispatchOrder[];
  scalingRecords: ScalingRecord[];
  yards: Yard[];
  siteCleanings: SiteCleaning[];
  plantings: Planting[];
  salesOrders: SalesOrder[];
}

// 状态接口
interface AppState extends AppData {
  // UI状态
  ui: UIState;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // 用户信息
  user: UserInfo;
  setUser: (user: Partial<UserInfo>) => void;

  // 面包屑导航
  breadcrumb: BreadcrumbItem[];
  setBreadcrumb: (items: BreadcrumbItem[]) => void;

  // 通知数量
  notifications: number;
  setNotifications: (count: number) => void;
  // 仪表盘统计
  getDashboardStats: () => DashboardStats;

  // ============ 通用增删改方法 ============

  // 林班
  addCompartment: (data: Omit<Compartment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCompartment: (id: string, data: Partial<Compartment>) => void;
  deleteCompartment: (id: string) => void;

  // 小班
  addSubCompartment: (data: Omit<SubCompartment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSubCompartment: (id: string, data: Partial<SubCompartment>) => void;
  deleteSubCompartment: (id: string) => void;

  // 采伐限额
  addHarvestQuota: (data: Omit<HarvestQuota, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateHarvestQuota: (id: string, data: Partial<HarvestQuota>) => void;
  deleteHarvestQuota: (id: string) => void;

  // 蓄积测算
  addVolumeCalculate: (data: Omit<VolumeCalculate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateVolumeCalculate: (id: string, data: Partial<VolumeCalculate>) => void;
  deleteVolumeCalculate: (id: string) => void;

  // 号树挂牌
  addMarkedTree: (data: Omit<MarkedTree, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMarkedTree: (id: string, data: Partial<MarkedTree>) => void;
  deleteMarkedTree: (id: string) => void;

  // 伐倒造材
  addCuttingRecord: (data: Omit<CuttingRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCuttingRecord: (id: string, data: Partial<CuttingRecord>) => void;
  deleteCuttingRecord: (id: string) => void;

  // 集材道
  addSkiddingRoad: (data: Omit<SkiddingRoad, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSkiddingRoad: (id: string, data: Partial<SkiddingRoad>) => void;
  deleteSkiddingRoad: (id: string) => void;

  // 车辆派单
  addDispatchOrder: (data: Omit<DispatchOrder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDispatchOrder: (id: string, data: Partial<DispatchOrder>) => void;
  deleteDispatchOrder: (id: string) => void;

  // 检尺记录
  addScalingRecord: (data: Omit<ScalingRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateScalingRecord: (id: string, data: Partial<ScalingRecord>) => void;
  deleteScalingRecord: (id: string) => void;

  // 楞场
  addYard: (data: Omit<Yard, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateYard: (id: string, data: Partial<Yard>) => void;
  deleteYard: (id: string) => void;

  // 迹地清理
  addSiteCleaning: (data: Omit<SiteCleaning, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSiteCleaning: (id: string, data: Partial<SiteCleaning>) => void;
  deleteSiteCleaning: (id: string) => void;

  // 苗木栽植
  addPlanting: (data: Omit<Planting, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePlanting: (id: string, data: Partial<Planting>) => void;
  deletePlanting: (id: string) => void;

  // 销售订单
  addSalesOrder: (data: Omit<SalesOrder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSalesOrder: (id: string, data: Partial<SalesOrder>) => void;
  deleteSalesOrder: (id: string) => void;

  // 重置所有数据
  resetAllData: () => void;
}

const now = () => formatDate(new Date());

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ============ 初始数据 ============
      ...mockInitialData,

      // ============ UI状态 ============
      ui: {
        sidebarCollapsed: false,
        theme: 'light',
      },
      toggleSidebar: () =>
        set((state) => ({ ui: { ...state.ui, sidebarCollapsed: !state.ui.sidebarCollapsed } })),
      setSidebarCollapsed: (collapsed) =>
        set((state) => ({ ui: { ...state.ui, sidebarCollapsed: collapsed } })),

      // ============ 用户信息 ============
      user: {
        id: 'user_001',
        name: '林场管理员',
        role: '系统管理员',
        department: '生产技术科',
      },
      setUser: (userData) =>
        set((state) => ({ user: { ...state.user, ...userData } })),

      // ============ 面包屑导航 ============
      breadcrumb: [{ label: '工作台', path: '/' }],
      setBreadcrumb: (items) => set({ breadcrumb: items }),

      // ============ 通知数量 ============
      notifications: 5,
      setNotifications: (count) => set({ notifications: count }),

      // ============ 仪表盘统计 ============
      getDashboardStats: () => {
        const s = get();
        const currentYear = new Date().getFullYear();

        const totalArea = s.compartments.reduce((sum, c) => sum + c.area, 0);
        const totalStockVolume = s.compartments.reduce((sum, c) => sum + c.stockVolume, 0);

        const yearQuotas = s.harvestQuotas.filter((q) => q.year === currentYear);
        const yearQuota = yearQuotas.reduce((sum, q) => sum + q.approvedVolume, 0);
        const usedQuota = yearQuotas.reduce((sum, q) => sum + q.usedVolume, 0);

        const yearCutting = s.cuttingRecords.filter(
          (r) => r.cutDate && new Date(r.cutDate).getFullYear() === currentYear
        );
        const yearHarvestVolume = yearCutting.reduce((sum, r) => sum + r.totalVolume, 0);

        const yearOrders = s.salesOrders.filter(
          (o) => o.orderDate && new Date(o.orderDate).getFullYear() === currentYear
        );
        const yearSalesVolume = yearOrders.reduce((sum, o) => sum + o.totalVolume, 0);
        const yearSalesAmount = yearOrders.reduce((sum, o) => sum + o.actualAmount, 0);

        const pendingDispatch = s.dispatchOrders.filter(
          (o) => o.status === '空闲' || o.status === '运输中'
        ).length;

        const yardStock = s.yards.reduce((sum, y) => sum + y.usedCapacity, 0);

        return {
          totalCompartments: s.compartments.length,
          totalSubCompartments: s.subCompartments.length,
          totalArea: Math.round(totalArea * 100) / 100,
          totalStockVolume: Math.round(totalStockVolume),
          yearQuota,
          usedQuota,
          yearHarvestVolume: Math.round(yearHarvestVolume * 100) / 100,
          yearSalesVolume: Math.round(yearSalesVolume * 100) / 100,
          yearSalesAmount: Math.round(yearSalesAmount * 100) / 100,
          pendingDispatch,
          yardStock: Math.round(yardStock * 100) / 100,
        };
      },

      // ============ 林班 CRUD ============
      addCompartment: (data) =>
        set((state) => ({
          compartments: [
            ...state.compartments,
            { ...data, id: generateId('cmp'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateCompartment: (id, data) =>
        set((state) => ({
          compartments: state.compartments.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteCompartment: (id) =>
        set((state) => ({
          compartments: state.compartments.filter((item) => item.id !== id),
        })),

      // ============ 小班 CRUD ============
      addSubCompartment: (data) =>
        set((state) => ({
          subCompartments: [
            ...state.subCompartments,
            { ...data, id: generateId('sub'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateSubCompartment: (id, data) =>
        set((state) => ({
          subCompartments: state.subCompartments.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteSubCompartment: (id) =>
        set((state) => ({
          subCompartments: state.subCompartments.filter((item) => item.id !== id),
        })),

      // ============ 采伐限额 CRUD ============
      addHarvestQuota: (data) =>
        set((state) => ({
          harvestQuotas: [
            ...state.harvestQuotas,
            { ...data, id: generateId('qt'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateHarvestQuota: (id, data) =>
        set((state) => ({
          harvestQuotas: state.harvestQuotas.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteHarvestQuota: (id) =>
        set((state) => ({
          harvestQuotas: state.harvestQuotas.filter((item) => item.id !== id),
        })),

      // ============ 蓄积测算 CRUD ============
      addVolumeCalculate: (data) =>
        set((state) => ({
          volumeCalculates: [
            ...state.volumeCalculates,
            { ...data, id: generateId('vol'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateVolumeCalculate: (id, data) =>
        set((state) => ({
          volumeCalculates: state.volumeCalculates.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteVolumeCalculate: (id) =>
        set((state) => ({
          volumeCalculates: state.volumeCalculates.filter((item) => item.id !== id),
        })),

      // ============ 号树挂牌 CRUD ============
      addMarkedTree: (data) =>
        set((state) => ({
          markedTrees: [
            ...state.markedTrees,
            { ...data, id: generateId('mk'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateMarkedTree: (id, data) =>
        set((state) => ({
          markedTrees: state.markedTrees.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteMarkedTree: (id) =>
        set((state) => ({
          markedTrees: state.markedTrees.filter((item) => item.id !== id),
        })),

      // ============ 伐倒造材 CRUD ============
      addCuttingRecord: (data) =>
        set((state) => ({
          cuttingRecords: [
            ...state.cuttingRecords,
            { ...data, id: generateId('cut'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateCuttingRecord: (id, data) =>
        set((state) => ({
          cuttingRecords: state.cuttingRecords.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteCuttingRecord: (id) =>
        set((state) => ({
          cuttingRecords: state.cuttingRecords.filter((item) => item.id !== id),
        })),

      // ============ 集材道 CRUD ============
      addSkiddingRoad: (data) =>
        set((state) => ({
          skiddingRoads: [
            ...state.skiddingRoads,
            { ...data, id: generateId('rd'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateSkiddingRoad: (id, data) =>
        set((state) => ({
          skiddingRoads: state.skiddingRoads.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteSkiddingRoad: (id) =>
        set((state) => ({
          skiddingRoads: state.skiddingRoads.filter((item) => item.id !== id),
        })),

      // ============ 车辆派单 CRUD ============
      addDispatchOrder: (data) =>
        set((state) => ({
          dispatchOrders: [
            ...state.dispatchOrders,
            { ...data, id: generateId('dsp'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateDispatchOrder: (id, data) =>
        set((state) => ({
          dispatchOrders: state.dispatchOrders.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteDispatchOrder: (id) =>
        set((state) => ({
          dispatchOrders: state.dispatchOrders.filter((item) => item.id !== id),
        })),

      // ============ 检尺记录 CRUD ============
      addScalingRecord: (data) =>
        set((state) => ({
          scalingRecords: [
            ...state.scalingRecords,
            { ...data, id: generateId('scl'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateScalingRecord: (id, data) =>
        set((state) => ({
          scalingRecords: state.scalingRecords.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteScalingRecord: (id) =>
        set((state) => ({
          scalingRecords: state.scalingRecords.filter((item) => item.id !== id),
        })),

      // ============ 楞场 CRUD ============
      addYard: (data) =>
        set((state) => ({
          yards: [
            ...state.yards,
            { ...data, id: generateId('yard'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateYard: (id, data) =>
        set((state) => ({
          yards: state.yards.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteYard: (id) =>
        set((state) => ({
          yards: state.yards.filter((item) => item.id !== id),
        })),

      // ============ 迹地清理 CRUD ============
      addSiteCleaning: (data) =>
        set((state) => ({
          siteCleanings: [
            ...state.siteCleanings,
            { ...data, id: generateId('clr'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateSiteCleaning: (id, data) =>
        set((state) => ({
          siteCleanings: state.siteCleanings.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteSiteCleaning: (id) =>
        set((state) => ({
          siteCleanings: state.siteCleanings.filter((item) => item.id !== id),
        })),

      // ============ 苗木栽植 CRUD ============
      addPlanting: (data) =>
        set((state) => ({
          plantings: [
            ...state.plantings,
            { ...data, id: generateId('plt'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updatePlanting: (id, data) =>
        set((state) => ({
          plantings: state.plantings.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deletePlanting: (id) =>
        set((state) => ({
          plantings: state.plantings.filter((item) => item.id !== id),
        })),

      // ============ 销售订单 CRUD ============
      addSalesOrder: (data) =>
        set((state) => ({
          salesOrders: [
            ...state.salesOrders,
            { ...data, id: generateId('ord'), createdAt: now(), updatedAt: now() },
          ],
        })),
      updateSalesOrder: (id, data) =>
        set((state) => ({
          salesOrders: state.salesOrders.map((item) =>
            item.id === id ? { ...item, ...data, updatedAt: now() } : item
          ),
        })),
      deleteSalesOrder: (id) =>
        set((state) => ({
          salesOrders: state.salesOrders.filter((item) => item.id !== id),
        })),

      // ============ 重置所有数据 ============
      resetAllData: () =>
        set({
          compartments: [...mockInitialData.compartments],
          subCompartments: [...mockInitialData.subCompartments],
          harvestQuotas: [...mockInitialData.harvestQuotas],
          volumeCalculates: [...mockInitialData.volumeCalculates],
          markedTrees: [...mockInitialData.markedTrees],
          cuttingRecords: [...mockInitialData.cuttingRecords],
          skiddingRoads: [...mockInitialData.skiddingRoads],
          dispatchOrders: [...mockInitialData.dispatchOrders],
          scalingRecords: [...mockInitialData.scalingRecords],
          yards: [...mockInitialData.yards],
          siteCleanings: [...mockInitialData.siteCleanings],
          plantings: [...mockInitialData.plantings],
          salesOrders: [...mockInitialData.salesOrders],
        }),
    }),
    {
      name: 'forest-harvest-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        compartments: state.compartments,
        subCompartments: state.subCompartments,
        harvestQuotas: state.harvestQuotas,
        volumeCalculates: state.volumeCalculates,
        markedTrees: state.markedTrees,
        cuttingRecords: state.cuttingRecords,
        skiddingRoads: state.skiddingRoads,
        dispatchOrders: state.dispatchOrders,
        scalingRecords: state.scalingRecords,
        yards: state.yards,
        siteCleanings: state.siteCleanings,
        plantings: state.plantings,
        salesOrders: state.salesOrders,
      }),
    }
  )
);
