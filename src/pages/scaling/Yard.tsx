import { useState } from 'react';
import { Warehouse, Box, PackageOpen, TrendingUp } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const YARD_COLORS = [
  { bg: 'from-forest-500 to-forest-700', bar: 'bg-forest-500' },
  { bg: 'from-wood-400 to-wood-600', bar: 'bg-wood-500' },
  { bg: 'from-blue-500 to-blue-700', bar: 'bg-blue-500' },
  { bg: 'from-osmanthus-400 to-osmanthus-600', bar: 'bg-osmanthus-500' },
  { bg: 'from-green-500 to-green-700', bar: 'bg-green-500' },
  { bg: 'from-amber-500 to-amber-700', bar: 'bg-amber-500' },
];

export default function Yard() {
  const { yards, scalingRecords } = useAppStore();
  const [selectedYard, setSelectedYard] = useState<string | null>(yards[0]?.id || null);

  const yardStats = {
    totalCapacity: yards.reduce((s, y) => s + y.capacity, 0),
    totalUsed: yards.reduce((s, y) => s + y.usedCapacity, 0),
    emptySlots: yards.reduce((s, y) => s + Math.max(0, y.capacity - y.usedCapacity), 0),
    turnover: 1.85,
  };

  const displayYards = yards.length >= 6 ? yards.slice(0, 6) : [
    ...yards,
    ...Array(Math.max(0, 6 - yards.length)).fill(null).map((_, i) => ({
      id: 'mock_' + i, code: `LW-0${yards.length + i + 1}`, name: `第${yards.length + i + 1}号楞位`,
      location: '-', area: 200, capacity: 500, usedCapacity: Math.floor(Math.random() * 400),
      manager: '-', phone: '-', yardPositions: [], establishDate: '-', status: '正常',
    })),
  ];

  const selected = displayYards.find(y => y.id === selectedYard);
  const stockItems = selected ? scalingRecords
    .filter(r => r.yardId === selected.id)
    .flatMap(r => r.logs.map(l => ({
      id: r.id + '_' + l.logNumber,
      woodNumber: `${r.recordNo}-${l.logNumber}`,
      species: r.species,
      diameter: l.smallEndDiameter,
      volume: l.volume,
      date: r.checkDate,
    }))) : [];

  return (
    <PageShell>
      <PageHeader title="楞场堆码归类" description="楞位管理与原木堆码归类" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="总容量" value={yardStats.totalCapacity} unit="m³" icon={Warehouse} color="forest" />
        <StatCard title="总存量" value={yardStats.totalUsed.toFixed(0)} unit="m³" icon={Box} color="wood" />
        <StatCard title="空位数" value={Math.round(yardStats.emptySlots)} unit="m³" icon={PackageOpen} color="osmanthus" />
        <StatCard title="周转率" value={yardStats.turnover} unit="次/月" icon={TrendingUp} color="blue" trend={12} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {displayYards.map((y, idx) => {
          const color = YARD_COLORS[idx % YARD_COLORS.length];
          const rate = y.capacity ? (y.usedCapacity / y.capacity) * 100 : 0;
          const isFull = rate >= 90;
          return (
            <div key={y.id} onClick={() => setSelectedYard(y.id)} className={`card-shadow p-5 cursor-pointer transition-all ${selectedYard === y.id ? 'ring-2 ring-forest-400 ring-offset-2' : ''}`}>
              <div className={`bg-gradient-to-r ${color.bg} rounded-xl p-4 text-white mb-4`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-xs opacity-80">{y.code}</p>
                    <p className="text-lg font-bold">{y.name}</p>
                  </div>
                  <StatusTag status={isFull ? 'full' : 'approved'} label={isFull ? '已满' : y.status} />
                </div>
                <p className="text-sm opacity-80">{y.yardPositions?.[0]?.species || '综合材种'}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">已存/容量</span>
                  <span className="font-medium">{y.usedCapacity.toFixed(0)} / {y.capacity} m³</span>
                </div>
                <div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${color.bar} rounded-full transition-all`} style={{ width: `${Math.min(rate, 100)}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-right">使用率 {rate.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="card-shadow overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">{selected ? `${selected.name} - 库存明细` : '请选择楞位查看库存明细'}</h3>
        </div>
        {!selected || stockItems.length === 0 ? <EmptyState type="search" title="暂无库存记录" description="该楞位尚无入库原木" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>原木编号</th><th>树种</th><th>径级(cm)</th><th>材积(m³)</th><th>入库日期</th></tr></thead>
              <tbody>{stockItems.map(item => (
                <tr key={item.id}>
                  <td className="font-medium text-forest-700">{item.woodNumber}</td>
                  <td>{item.species}</td>
                  <td>{item.diameter}</td>
                  <td>{item.volume.toFixed(4)}</td>
                  <td>{item.date}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}
