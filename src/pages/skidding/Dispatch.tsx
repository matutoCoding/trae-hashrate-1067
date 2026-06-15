import { useState } from 'react';
import { Plus, Clock, Truck, CheckCircle, CheckSquare, Package, Edit2, Trash2 } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const STATUS_FLOW = [
  { key: 'pending', label: '待装货', next: 'loading' },
  { key: 'loading', label: '装车中', next: 'transit' },
  { key: 'transit', label: '运输中', next: 'arrived' },
  { key: 'arrived', label: '已到达', next: 'completed' },
  { key: 'completed', label: '已完成', next: null },
];
const STATUS_MAP: any = { pending: 'pending', loading: 'loading', transit: 'transit', arrived: 'transit', completed: 'completed' };

export default function Dispatch() {
  const { dispatchOrders, addDispatchOrder, updateDispatchOrder, deleteDispatchOrder } = useAppStore();
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [driverFilter, setDriverFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    orderNo: '', vehicleNo: '', driver: '', phone: '', fromLocation: '', toLocation: '',
    materialType: '', volume: '', dispatchTime: new Date().toISOString().slice(0, 10),
  });

  const normalize = (s: string) => {
    if (s.includes('待装') || s === '空闲') return 'pending';
    if (s.includes('装车') || s.includes('装货')) return 'loading';
    if (s.includes('运输')) return 'transit';
    if (s.includes('到达')) return 'arrived';
    if (s.includes('完成')) return 'completed';
    return 'pending';
  };
  const getStatusKey = (o: any) => normalize(o.status);
  const getStatusLabel = (k: string) => STATUS_FLOW.find(f => f.key === k)?.label || k;

  const counts = { pending: 0, loading: 0, transit: 0, completed: 0 };
  dispatchOrders.forEach(o => { const k = getStatusKey(o); if (k in counts) counts[k as keyof typeof counts]++; else if (k === 'arrived') counts.transit++; });

  const filtered = dispatchOrders.filter(o => {
    if (vehicleFilter && !o.vehicleNo.includes(vehicleFilter)) return false;
    if (driverFilter && !o.driver.includes(driverFilter)) return false;
    if (statusFilter && getStatusKey(o) !== statusFilter) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({ orderNo: item.orderNo, vehicleNo: item.vehicleNo, driver: item.driver, phone: item.phone, fromLocation: item.fromLocation, toLocation: item.toLocation, materialType: item.cargoType, volume: String(item.cargoVolume), dispatchTime: item.planDate });
    } else {
      setEditingId(null);
      setForm({ orderNo: 'PD' + Date.now().toString().slice(-6), vehicleNo: '', driver: '', phone: '', fromLocation: '', toLocation: '', materialType: '', volume: '', dispatchTime: new Date().toISOString().slice(0, 10) });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.vehicleNo || !form.driver) return;
    const data: any = {
      orderNo: form.orderNo, roadId: '', vehicleNo: form.vehicleNo, driver: form.driver, phone: form.phone,
      vehicleType: '货车', loadCapacity: 10, fromLocation: form.fromLocation, toLocation: form.toLocation,
      cargoType: form.materialType, cargoVolume: Number(form.volume) || 0, cargoWeight: 0,
      planDate: form.dispatchTime, distance: 0, freight: 0, status: '空闲',
    };
    if (editingId) updateDispatchOrder(editingId, data);
    else addDispatchOrder(data);
    setModalOpen(false);
  };

  const advanceStatus = (o: any) => {
    const current = getStatusKey(o);
    const flow = STATUS_FLOW.find(f => f.key === current);
    if (flow?.next) {
      const labelMap: any = { loading: '装车中', transit: '运输中', arrived: '已到达', completed: '已完成' };
      updateDispatchOrder(o.id, { status: labelMap[flow.next] || o.status });
    }
  };

  return (
    <PageShell>
      <PageHeader title="车辆派单" description="运材车辆调度与派单管理"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新建派单</button>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="待装货" value={counts.pending} icon={Clock} color="osmanthus" />
        <StatCard title="运输中" value={counts.loading + counts.transit} icon={Truck} color="blue" />
        <StatCard title="已到达" value={0} icon={CheckCircle} color="wood" />
        <StatCard title="已完成" value={counts.completed} icon={CheckSquare} color="forest" />
      </div>
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className="form-input" value={vehicleFilter} onChange={e => setVehicleFilter(e.target.value)} placeholder="车牌号" />
          <input className="form-input" value={driverFilter} onChange={e => setDriverFilter(e.target.value)} placeholder="司机姓名" />
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部状态</option>{STATUS_FLOW.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>派单号</th><th>车牌号</th><th>司机</th><th>联系电话</th><th>起点</th><th>终点</th><th>材种</th><th>装载量(m³)</th><th>派单时间</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>{filtered.map(o => {
                const k = getStatusKey(o);
                const flow = STATUS_FLOW.find(f => f.key === k);
                return (
                  <tr key={o.id}>
                    <td className="font-medium text-forest-700">{o.orderNo}</td>
                    <td>{o.vehicleNo}</td><td>{o.driver}</td><td>{o.phone}</td>
                    <td>{o.fromLocation}</td><td>{o.toLocation}</td>
                    <td>{o.cargoType}</td><td>{o.cargoVolume.toFixed(2)}</td>
                    <td>{o.planDate}</td>
                    <td><StatusTag status={STATUS_MAP[k] || 'pending'} label={getStatusLabel(k)} /></td>
                    <td>
                      <div className="flex gap-1">
                        {flow?.next && <button onClick={() => advanceStatus(o)} className="btn-primary !py-1 !px-2 text-xs">{flow.next === 'completed' ? '完成' : '流转'}</button>}
                        <button onClick={() => openModal(o)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteDispatchOrder(o.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑派单' : '新建派单'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="form-label">派单号</label><input className="form-input" value={form.orderNo} onChange={e => setForm({ ...form, orderNo: e.target.value })} /></div>
          <div><label className="form-label">车牌号 *</label><input className="form-input" value={form.vehicleNo} onChange={e => setForm({ ...form, vehicleNo: e.target.value })} /></div>
          <div><label className="form-label">司机 *</label><input className="form-input" value={form.driver} onChange={e => setForm({ ...form, driver: e.target.value })} /></div>
          <div><label className="form-label">联系电话</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="form-label">起点</label><input className="form-input" value={form.fromLocation} onChange={e => setForm({ ...form, fromLocation: e.target.value })} /></div>
          <div><label className="form-label">终点</label><input className="form-input" value={form.toLocation} onChange={e => setForm({ ...form, toLocation: e.target.value })} /></div>
          <div><label className="form-label">材种</label><input className="form-input" value={form.materialType} onChange={e => setForm({ ...form, materialType: e.target.value })} /></div>
          <div><label className="form-label">装载量(m³)</label><input type="number" step="0.01" className="form-input" value={form.volume} onChange={e => setForm({ ...form, volume: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="form-label">派单时间</label><input type="datetime-local" className="form-input" value={form.dispatchTime} onChange={e => setForm({ ...form, dispatchTime: e.target.value })} /></div>
        </div>
      </Modal>
    </PageShell>
  );
}
