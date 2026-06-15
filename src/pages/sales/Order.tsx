import { useState } from 'react';
import { Plus, ChevronDown, ChevronRight, Edit2, Trash2, ShoppingCart, DollarSign, Calendar, Clock, FileText } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const STATUS_OPTIONS = [
  { key: 'draft', label: '草稿' },
  { key: 'confirmed', label: '已确认' },
  { key: 'shipped', label: '已发货' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
];
const STATUS_MAP: any = { 待确认: 'pending', 待发货: 'loading', 已发货: 'shipped', 已完成: 'completed', 已退款: 'cancelled', draft: 'draft', confirmed: 'approved', shipped: 'shipped', completed: 'completed', cancelled: 'cancelled' };

export default function Order() {
  const { salesOrders, addSalesOrder, updateSalesOrder, deleteSalesOrder } = useAppStore();
  const [customerFilter, setCustomerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    orderNo: 'SO' + Date.now().toString().slice(-6), customer: '', contact: '', phone: '',
    totalVolume: '', totalAmount: '', paidAmount: '', status: 'confirmed',
  });

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().slice(0, 10);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);

  const stats = {
    today: salesOrders.filter(o => o.orderDate === todayStart).length,
    monthVol: salesOrders.filter(o => o.orderDate >= monthStart).reduce((s, o) => s + o.totalVolume, 0),
    monthAmt: salesOrders.filter(o => o.orderDate >= monthStart).reduce((s, o) => s + o.actualAmount, 0),
    unpaid: salesOrders.reduce((s, o) => s + o.unpaidAmount, 0),
  };

  const getKey = (s: string) => {
    if (s === '待确认') return 'pending';
    if (s === '待发货') return 'confirmed';
    if (s === '已发货') return 'shipped';
    if (s === '已完成') return 'completed';
    if (s === '已退款') return 'cancelled';
    return STATUS_OPTIONS.find(o => o.key === s) ? s : 'draft';
  };
  const getLabel = (k: string) => STATUS_OPTIONS.find(o => o.key === k)?.label || k;

  const filtered = salesOrders.filter(o => {
    if (customerFilter && !o.customerName.includes(customerFilter)) return false;
    if (statusFilter && getKey(o.status) !== statusFilter) return false;
    if (dateFrom && o.orderDate < dateFrom) return false;
    if (dateTo && o.orderDate > dateTo) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({ orderNo: item.orderNo, customer: item.customerName, contact: item.customerName, phone: item.customerPhone, totalVolume: String(item.totalVolume), totalAmount: String(item.totalAmount), paidAmount: String(item.paidAmount), status: getKey(item.status) });
    } else {
      setEditingId(null);
      setForm({ orderNo: 'SO' + Date.now().toString().slice(-6), customer: '', contact: '', phone: '', totalVolume: '', totalAmount: '', paidAmount: '', status: 'confirmed' });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.customer) return;
    const totalAmount = Number(form.totalAmount) || 0;
    const paidAmount = Number(form.paidAmount) || 0;
    const statusMap: any = { draft: '待确认', confirmed: '待发货', shipped: '已发货', completed: '已完成', cancelled: '已退款' };
    const data: any = {
      orderNo: form.orderNo, customerName: form.customer, customerPhone: form.phone, customerAddress: form.contact,
      items: [{ itemNo: 1, species: '杉木' as any, grade: '一等', spec: '4m长材', volume: Number(form.totalVolume) || 0, count: 10, unitPrice: totalAmount / Math.max(0.001, Number(form.totalVolume) || 1), amount: totalAmount }],
      totalVolume: Number(form.totalVolume) || 0, totalAmount, discountAmount: 0, actualAmount: totalAmount,
      paidAmount, unpaidAmount: totalAmount - paidAmount, salesperson: useAppStore.getState().user.name,
      orderDate: new Date().toISOString().slice(0, 10), deliveryMethod: '自提' as any, paymentMethod: '银行转账' as any,
      status: statusMap[form.status] || '待确认',
    };
    if (editingId) updateSalesOrder(editingId, data);
    else addSalesOrder(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader title="销售订单" description="木材销售订单管理与跟踪"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新建订单</button>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="今日订单数" value={stats.today} unit="单" icon={FileText} color="forest" />
        <StatCard title="本月销量" value={stats.monthVol.toFixed(2)} unit="m³" icon={ShoppingCart} color="wood" />
        <StatCard title="本月销售额" value={stats.monthAmt.toFixed(0)} unit="元" icon={DollarSign} color="osmanthus" />
        <StatCard title="待回款" value={stats.unpaid.toFixed(0)} unit="元" icon={Clock} color="blue" />
      </div>
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input className="form-input" value={customerFilter} onChange={e => setCustomerFilter(e.target.value)} placeholder="客户名称" />
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部状态</option>{STATUS_OPTIONS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <input type="date" className="form-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <input type="date" className="form-input" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th></th><th>订单号</th><th>客户</th><th>联系人</th><th>电话</th><th>总材积(m³)</th><th>总金额(元)</th><th>已回款(元)</th><th>创建日期</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {filtered.map(o => (
                  <>
                    <tr key={o.id} className="cursor-pointer" onClick={() => setExpandedId(expandedId === o.id ? null : o.id)}>
                      <td>{expandedId === o.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}</td>
                      <td className="font-medium text-forest-700">{o.orderNo}</td>
                      <td>{o.customerName}</td><td>{o.customerName}</td><td>{o.customerPhone}</td>
                      <td>{o.totalVolume.toFixed(2)}</td><td>{o.totalAmount.toFixed(2)}</td>
                      <td className={o.unpaidAmount > 0 ? 'text-osmanthus-600' : 'text-forest-600'}>{o.paidAmount.toFixed(2)}</td>
                      <td>{o.orderDate}</td>
                      <td><StatusTag status={STATUS_MAP[getKey(o.status)] || 'draft'} label={getLabel(getKey(o.status))} /></td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="flex gap-1">
                          <button onClick={() => openModal(o)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteSalesOrder(o.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === o.id && (
                      <tr key={o.id + '-exp'}><td colSpan={11} className="!bg-wood-50/50">
                        <div className="p-4">
                          <h4 className="font-medium mb-2 text-wood-700">订单明细</h4>
                          <table className="data-table">
                            <thead><tr><th>材种</th><th>规格</th><th>材积</th><th>单价(元/m³)</th><th>金额(元)</th></tr></thead>
                            <tbody>{o.items.map((item, i) => (
                              <tr key={i}>
                                <td>{item.species}</td><td>{item.spec}</td><td>{item.volume.toFixed(2)}</td>
                                <td>{item.unitPrice.toFixed(2)}</td><td>{item.amount.toFixed(2)}</td>
                              </tr>
                            ))}</tbody>
                          </table>
                        </div>
                      </td></tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑订单' : '新建订单'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="form-label">订单号</label><input className="form-input" value={form.orderNo} onChange={e => setForm({ ...form, orderNo: e.target.value })} /></div>
          <div><label className="form-label">客户 *</label><input className="form-input" value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} /></div>
          <div><label className="form-label">联系人</label><input className="form-input" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} /></div>
          <div><label className="form-label">电话</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="form-label">总材积(m³)</label><input type="number" step="0.01" className="form-input" value={form.totalVolume} onChange={e => setForm({ ...form, totalVolume: e.target.value })} /></div>
          <div><label className="form-label">总金额(元)</label><input type="number" className="form-input" value={form.totalAmount} onChange={e => setForm({ ...form, totalAmount: e.target.value })} /></div>
          <div><label className="form-label">已回款(元)</label><input type="number" className="form-input" value={form.paidAmount} onChange={e => setForm({ ...form, paidAmount: e.target.value })} /></div>
          <div><label className="form-label">状态</label>
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {STATUS_OPTIONS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
