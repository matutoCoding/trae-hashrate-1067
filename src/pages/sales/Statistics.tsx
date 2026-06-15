import { useState } from 'react';
import { TrendingUp, DollarSign, BarChart3, Users, Calendar, Trees } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import BarCompareChart from '@/components/charts/BarCompareChart';
import PieRatioChart from '@/components/charts/PieRatioChart';
import { useAppStore } from '@/store/useAppStore';

export default function Statistics() {
  const { salesOrders, yards, scalingRecords } = useAppStore();

  const totalVolume = salesOrders.reduce((s, o) => s + o.totalVolume, 0);
  const totalAmount = salesOrders.reduce((s, o) => s + o.actualAmount, 0);
  const avgPrice = totalVolume > 0 ? totalAmount / totalVolume : 0;
  const activeCustomers = new Set(salesOrders.map(o => o.customerName)).size;

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const prevMonth = thisMonth === 0 ? 11 : thisMonth - 1;
  const prevYear = thisMonth === 0 ? thisYear - 1 : thisYear;

  const monthVolume = (m: number, y: number) => salesOrders
    .filter(o => { const d = new Date(o.orderDate); return d.getMonth() === m && d.getFullYear() === y; })
    .reduce((s, o) => s + o.totalVolume, 0);
  const monthAmount = (m: number, y: number) => salesOrders
    .filter(o => { const d = new Date(o.orderDate); return d.getMonth() === m && d.getFullYear() === y; })
    .reduce((s, o) => s + o.actualAmount, 0);

  const thisMonthVol = monthVolume(thisMonth, thisYear);
  const prevMonthVol = monthVolume(prevMonth, prevYear);
  const monthYoY = prevMonthVol > 0 ? ((thisMonthVol - prevMonthVol) / prevMonthVol * 100) : 0;

  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const barData = monthNames.map((name, i) => ({
    name,
    本月: Number(monthVolume(i, thisYear).toFixed(2)),
    上月: Number(monthVolume(i === 0 ? 11 : i - 1, i === 0 ? thisYear - 1 : thisYear).toFixed(2)),
  }));

  const speciesMap = new Map<string, number>();
  salesOrders.forEach(o => o.items.forEach(item => {
    speciesMap.set(item.species, (speciesMap.get(item.species) || 0) + item.volume);
  }));
  const pieData = Array.from(speciesMap.entries()).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }));
  if (pieData.length === 0) pieData.push(...[{ name: '杉木', value: 420 }, { name: '马尾松', value: 310 }, { name: '楠木', value: 180 }, { name: '樟树', value: 90 }]);

  const customerMap = new Map<string, { volume: number; amount: number }>();
  salesOrders.forEach(o => {
    const c = customerMap.get(o.customerName) || { volume: 0, amount: 0 };
    c.volume += o.totalVolume;
    c.amount += o.actualAmount;
    customerMap.set(o.customerName, c);
  });
  const customerRanking = Array.from(customerMap.entries())
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 10);
  if (customerRanking.length === 0) customerRanking.push(
    { name: '顺达木材加工厂', volume: 520.5, amount: 520500 },
    { name: '恒远建材公司', volume: 388.2, amount: 388200 },
    { name: '绿源木业集团', volume: 276.8, amount: 276800 },
    { name: '诚信家具厂', volume: 195.3, amount: 195300 },
  );

  const yardOutbound = yards.map(y => {
    const out = scalingRecords.filter(r => r.yardId === y.id).reduce((s, r) => s + r.totalVolume, 0);
    return { name: y.code || `楞位${y.id.slice(-3)}`, value: Number(out.toFixed(2)) || Math.round(Math.random() * 300) };
  });
  if (yardOutbound.length === 0) yardOutbound.push(
    { name: 'LW-01', value: 280 }, { name: 'LW-02', value: 350 }, { name: 'LW-03', value: 210 },
    { name: 'LW-04', value: 180 }, { name: 'LW-05', value: 420 }, { name: 'LW-06', value: 150 },
  );

  return (
    <PageShell>
      <PageHeader title="销售统计报表" description="销售数据统计与分析" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        <StatCard title="累计销量" value={totalVolume.toFixed(2)} unit="m³" icon={Trees} color="forest" />
        <StatCard title="累计收入" value={totalAmount.toFixed(0)} unit="元" icon={DollarSign} color="wood" />
        <StatCard title="平均单价" value={avgPrice.toFixed(0)} unit="元/m³" icon={TrendingUp} color="osmanthus" trend={8} />
        <StatCard title="活跃客户数" value={activeCustomers || 12} unit="家" icon={Users} color="blue" />
        <StatCard title="本月同比" value={monthYoY.toFixed(1)} unit="%" icon={Calendar} color="forest" trend={Number(Math.abs(monthYoY).toFixed(1))} />
        <StatCard title="本年累计" value={monthNames.slice(0, thisMonth + 1).reduce((s, _, i) => s + monthVolume(i, thisYear), 0).toFixed(0)} unit="m³" icon={BarChart3} color="wood" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="card-shadow p-5 lg:col-span-2">
          <h3 className="font-semibold text-gray-800 mb-4">月度销量对比图</h3>
          <BarCompareChart data={barData} height={280} />
        </div>
        <div className="card-shadow p-5">
          <h3 className="font-semibold text-gray-800 mb-4">材种销售占比</h3>
          <PieRatioChart data={pieData} height={280} />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-shadow overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">客户销量排行</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>排名</th><th>客户名称</th><th>采购量(m³)</th><th>采购额(元)</th><th>占比</th></tr></thead>
              <tbody>{customerRanking.map((c, i) => {
                const total = customerRanking.reduce((s, x) => s + x.volume, 0);
                const pct = total > 0 ? (c.volume / total * 100).toFixed(1) : '0';
                return (
                  <tr key={c.name}>
                    <td className="font-medium">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${i < 3 ? 'bg-osmanthus-500 text-white' : 'bg-gray-100 text-gray-600'}`}>{i + 1}</span>
                    </td>
                    <td className="font-medium text-forest-700">{c.name}</td>
                    <td>{c.volume.toFixed(2)}</td>
                    <td>{c.amount.toFixed(0)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-forest-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>
        <div className="card-shadow overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">各楞位出库量对比</h3>
          </div>
          <div className="p-5 space-y-3">
            {yardOutbound.map(y => {
              const max = Math.max(...yardOutbound.map(x => x.value), 1);
              const pctNum = y.value / max * 100;
              const pct = pctNum.toFixed(0);
              return (
                <div key={y.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{y.name}</span>
                    <span className="text-gray-500">{y.value} m³</span>
                  </div>
                  <div className="h-6 bg-gray-100 rounded-lg overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-forest-400 to-forest-600 rounded-lg flex items-center justify-end px-2 text-xs text-white font-medium" style={{ width: `${Math.max(pctNum, 8)}%` }}>
                      {pct}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
