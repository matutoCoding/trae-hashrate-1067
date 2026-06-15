import { useMemo } from 'react';
import {
  Trees,
  Layers,
  FileCheck,
  DollarSign,
  Plus,
  ClipboardList,
  TreePine,
  Calculator,
  ShoppingCart,
  Clock,
  AlertCircle,
  CheckSquare,
} from 'lucide-react';
import PageShell from '@/pages/PageShell';
import StatCard from '@/components/common/StatCard';
import AreaTrendChart from '@/components/charts/AreaTrendChart';
import PieRatioChart from '@/components/charts/PieRatioChart';
import { useAppStore } from '@/store/useAppStore';
import type { TreeSpecies } from '@/types';

const processSteps = [
  { name: '林班建档', percent: 100 },
  { name: '限额申报', percent: 75 },
  { name: '号树挂牌', percent: 60 },
  { name: '伐倒造材', percent: 45 },
  { name: '检尺归楞', percent: 30 },
  { name: '销售出库', percent: 20 },
];

const quickEntries = [
  { icon: TreePine, label: '新增林班', color: 'forest' },
  { icon: FileCheck, label: '申报限额', color: 'wood' },
  { icon: Plus, label: '号树登记', color: 'osmanthus' },
  { icon: Calculator, label: '检尺录入', color: 'blue' },
  { icon: ShoppingCart, label: '创建订单', color: 'forest' },
];

const todoItems = [
  { icon: AlertCircle, label: '待审批限额', count: 3, color: 'text-osmanthus-600 bg-osmanthus-400/15' },
  { icon: ClipboardList, label: '待检尺', count: 8, color: 'text-blue-600 bg-blue-400/15' },
  { icon: CheckSquare, label: '待派单', count: 5, color: 'text-forest-600 bg-forest-400/15' },
];

export default function Dashboard() {
  const { compartments, subCompartments, harvestQuotas, salesOrders, getDashboardStats } = useAppStore();
  const stats = getDashboardStats();

  const trendData = useMemo(() => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月'];
    return months.map((m) => ({
      name: m,
      采伐量: Math.round(200 + Math.random() * 400),
      销售量: Math.round(180 + Math.random() * 380),
    }));
  }, []);

  const speciesData = useMemo(() => {
    const speciesMap = new Map<TreeSpecies, number>();
    subCompartments.forEach((s) => {
      const prev = speciesMap.get(s.species) || 0;
      speciesMap.set(s.species, prev + s.stockVolume);
    });
    return Array.from(speciesMap.entries()).map(([name, value]) => ({ name, value: Math.round(value) }));
  }, [subCompartments]);

  const pendingQuotas = harvestQuotas.filter((q) => q.status === '待审核' || q.status === '审核中').length;
  const pendingScaling = 8;
  const pendingDispatch = 5;

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-wood-800">工作台</h1>
        <p className="mt-1 text-sm text-wood-500">林场采伐作业管理数据总览</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard
          title="全场总面积"
          value={stats.totalArea.toLocaleString()}
          unit="公顷"
          icon={Layers}
          trend={2.5}
          color="forest"
        />
        <StatCard
          title="总蓄积量"
          value={stats.totalStockVolume.toLocaleString()}
          unit="m³"
          icon={Trees}
          trend={1.8}
          color="wood"
        />
        <StatCard
          title="年度采伐限额"
          value={stats.yearQuota.toLocaleString()}
          unit="m³"
          icon={FileCheck}
          trend={-3.2}
          color="osmanthus"
        />
        <StatCard
          title="本年销售额"
          value={`¥${(stats.yearSalesAmount / 10000).toFixed(1)}`}
          unit="万元"
          icon={DollarSign}
          trend={12.6}
          color="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-wood-800">采伐/销售月度趋势</h3>
            <span className="text-xs text-wood-400">单位：m³</span>
          </div>
          <AreaTrendChart data={trendData} height={260} />
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-lg font-semibold text-wood-800 mb-4">树种占比</h3>
          <PieRatioChart data={speciesData} height={260} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-lg font-semibold text-wood-800 mb-5">采伐作业流程进度</h3>
          <div className="space-y-4">
            {processSteps.map((step, idx) => (
              <div key={step.name}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      step.percent === 100 ? 'bg-forest-500 text-white' : 'bg-wood-200 text-wood-600'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-sm font-medium text-wood-700">{step.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-forest-600">{step.percent}%</span>
                </div>
                <div className="h-2 bg-wood-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-forest-400 to-forest-600 rounded-full transition-all duration-500"
                    style={{ width: `${step.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-5">
            <Clock className="w-5 h-5 text-osmanthus-600" />
            <h3 className="text-lg font-semibold text-wood-800">待办事项</h3>
          </div>
          <div className="space-y-3">
            {todoItems.map((item, idx) => {
              const counts = [pendingQuotas, pendingScaling, pendingDispatch];
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-forest-200 hover:bg-forest-50/30 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-wood-700">{item.label}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-osmanthus-400/15 text-osmanthus-700">
                    {counts[idx]} 项
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <h3 className="text-lg font-semibold text-wood-800 mb-5">快捷入口</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {quickEntries.map((entry) => {
            const Icon = entry.icon;
            const bgMap: Record<string, string> = {
              forest: 'bg-forest-50 group-hover:bg-forest-100',
              wood: 'bg-wood-50 group-hover:bg-wood-100',
              osmanthus: 'bg-osmanthus-50 group-hover:bg-osmanthus-100',
              blue: 'bg-blue-50 group-hover:bg-blue-100',
            };
            const iconBgMap: Record<string, string> = {
              forest: 'bg-gradient-to-br from-forest-500 to-forest-700',
              wood: 'bg-gradient-to-br from-wood-400 to-wood-600',
              osmanthus: 'bg-gradient-to-br from-osmanthus-400 to-osmanthus-600',
              blue: 'bg-gradient-to-br from-blue-500 to-blue-700',
            };
            return (
              <button
                key={entry.label}
                className={`group flex flex-col items-center gap-3 p-5 rounded-xl ${bgMap[entry.color]} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer`}
              >
                <div className={`w-12 h-12 rounded-xl ${iconBgMap[entry.color]} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-wood-700 group-hover:text-forest-700 transition-colors">
                  {entry.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
