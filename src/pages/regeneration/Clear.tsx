import { useState } from 'react';
import { Plus, Edit2, Trash2, Leaf } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const CLEAN_TYPES = ['全面清理', '带状清理', '块状清理'];
const STATUS_FLOW = [
  { key: 'planned', label: '计划中', map: 'draft' },
  { key: 'working', label: '进行中', map: 'working' },
  { key: 'completed', label: '已完成', map: 'completed' },
  { key: 'accepted', label: '已验收', map: 'accepted' },
];

export default function Clear() {
  const { siteCleanings, subCompartments, addSiteCleaning, updateSiteCleaning, deleteSiteCleaning } = useAppStore();
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    subId: '', cleanArea: '', cleanType: '全面清理', workers: '', cost: '',
    workDate: new Date().toISOString().slice(0, 10), inspector: '', inspectDate: '', status: 'planned',
  });

  const getStatusKey = (s: string) => {
    if (s.includes('验收')) return 'accepted';
    if (s.includes('完成')) return 'completed';
    if (s.includes('进行') || s.includes('审核中')) return 'working';
    return 'planned';
  };
  const getLabel = (k: string) => STATUS_FLOW.find(f => f.key === k)?.label || k;
  const getMapStatus = (k: string) => STATUS_FLOW.find(f => f.key === k)?.map || 'draft';

  const filtered = siteCleanings.filter(r => !statusFilter || getStatusKey(r.status) === statusFilter);

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({ subId: item.subCompartmentId, cleanArea: String(item.cleanArea * 15), cleanType: item.cleanType, workers: String(Math.round(item.cost / 200)), cost: String(item.cost), workDate: item.actualDate, inspector: item.inspector, inspectDate: item.inspectDate, status: getStatusKey(item.status) });
    } else {
      setEditingId(null);
      setForm({ subId: subCompartments[0]?.id || '', cleanArea: '', cleanType: '全面清理', workers: '', cost: '', workDate: new Date().toISOString().slice(0, 10), inspector: '', inspectDate: '', status: 'planned' });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    const statusLabel: any = { planned: '待审核', working: '进行中', completed: '已完成', accepted: '已完成' };
    const data: any = {
      subCompartmentId: form.subId, quotaId: '', planDate: form.workDate, actualDate: form.workDate,
      cleanArea: Number(form.cleanArea) / 15, cleanType: form.cleanType as any, wasteTreatment: '堆腐',
      slashPileCount: Math.round(Number(form.cleanArea) / 5), cost: Number(form.cost) || 0,
      worker: '施工队', inspector: form.inspector, inspectDate: form.inspectDate,
      quality: '良', status: statusLabel[form.status] || '待审核',
    };
    if (editingId) updateSiteCleaning(editingId, data);
    else addSiteCleaning(data);
    setModalOpen(false);
  };

  const advanceStatus = (id: string, currentKey: string) => {
    const idx = STATUS_FLOW.findIndex(f => f.key === currentKey);
    if (idx >= 0 && idx < STATUS_FLOW.length - 1) {
      const next = STATUS_FLOW[idx + 1];
      const statusLabel: any = { planned: '待审核', working: '进行中', completed: '已完成', accepted: '已完成' };
      updateSiteCleaning(id, { status: statusLabel[next.key] || next.label });
    }
  };

  return (
    <PageShell>
      <PageHeader title="迹地清理" description="采伐迹地清理作业与验收管理"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新增清理</button>}
      />
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 gap-3">
          <select className="form-select max-w-xs" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部状态</option>{STATUS_FLOW.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>记录编号</th><th>涉及小班</th><th>清理面积(亩)</th><th>清理方式</th><th>用工数</th><th>费用(元)</th><th>作业日期</th><th>验收人</th><th>验收日期</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>{filtered.map(r => {
                const sub = subCompartments.find(s => s.id === r.subCompartmentId);
                const sk = getStatusKey(r.status);
                return (
                  <tr key={r.id}>
                    <td className="font-medium text-forest-700">{r.id.slice(-8)}</td>
                    <td>{sub?.code || '-'}</td>
                    <td>{(r.cleanArea * 15).toFixed(2)}</td>
                    <td>{r.cleanType}</td>
                    <td>{Math.round(r.cost / 200)}</td>
                    <td>{r.cost.toFixed(0)}</td>
                    <td>{r.actualDate}</td>
                    <td>{r.inspector || '-'}</td>
                    <td>{r.inspectDate || '-'}</td>
                    <td><StatusTag status={getMapStatus(sk) as any} label={getLabel(sk)} /></td>
                    <td>
                      <div className="flex gap-1">
                        {sk !== 'accepted' && <button onClick={() => advanceStatus(r.id, sk)} className="btn-primary !py-1 !px-2 text-xs">流转</button>}
                        <button onClick={() => openModal(r)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteSiteCleaning(r.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑清理' : '新增清理'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="form-label">涉及小班</label>
            <select className="form-select" value={form.subId} onChange={e => setForm({ ...form, subId: e.target.value })}>
              {subCompartments.map(s => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
            </select>
          </div>
          <div><label className="form-label">清理方式</label>
            <select className="form-select" value={form.cleanType} onChange={e => setForm({ ...form, cleanType: e.target.value })}>
              {CLEAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="form-label">清理面积(亩)</label><input type="number" step="0.01" className="form-input" value={form.cleanArea} onChange={e => setForm({ ...form, cleanArea: e.target.value })} /></div>
          <div><label className="form-label">用工数</label><input type="number" className="form-input" value={form.workers} onChange={e => setForm({ ...form, workers: e.target.value })} /></div>
          <div><label className="form-label">费用(元)</label><input type="number" className="form-input" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} /></div>
          <div><label className="form-label">作业日期</label><input type="date" className="form-input" value={form.workDate} onChange={e => setForm({ ...form, workDate: e.target.value })} /></div>
          <div><label className="form-label">状态</label>
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {STATUS_FLOW.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div><label className="form-label">验收人</label><input className="form-input" value={form.inspector} onChange={e => setForm({ ...form, inspector: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="form-label">验收日期</label><input type="date" className="form-input" value={form.inspectDate} onChange={e => setForm({ ...form, inspectDate: e.target.value })} /></div>
        </div>
      </Modal>
    </PageShell>
  );
}
