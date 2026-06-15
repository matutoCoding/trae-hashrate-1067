import { useState } from 'react';
import { Plus, Edit2, Trash2, Sprout } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const SPECIES_OPTIONS = ['杉木', '马尾松', '湿地松', '樟树', '楠木', '栎树', '枫树'];
const STATUS_MAP: any = { 待审核: 'pending', 审核中: 'working', 已通过: 'approved', 已完成: 'completed' };

export default function Planting() {
  const { plantings, subCompartments, addPlanting, updatePlanting, deletePlanting } = useAppStore();
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    subId: '', area: '', species: '杉木', source: '本地苗圃', count: '',
    unitPrice: '', workDate: new Date().toISOString().slice(0, 10),
    survivalRate: '', surveyDate: '', replantCount: '', status: '已完成',
  });

  const filtered = plantings.filter(r => {
    if (speciesFilter && r.species !== speciesFilter) return false;
    if (statusFilter && r.status !== statusFilter) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({
        subId: item.subCompartmentId, area: String(item.plantArea * 15), species: item.species,
        source: item.seedlingType, count: String(item.plantCount), unitPrice: String(item.seedlingCost / Math.max(1, item.plantCount)),
        workDate: item.actualDate, survivalRate: String(item.survivalRate || ''),
        surveyDate: item.inspectDate, replantCount: '', status: item.status,
      });
    } else {
      setEditingId(null);
      setForm({
        subId: subCompartments[0]?.id || '', area: '', species: '杉木', source: '本地苗圃', count: '',
        unitPrice: '', workDate: new Date().toISOString().slice(0, 10),
        survivalRate: '', surveyDate: '', replantCount: '', status: '已完成',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    const count = Number(form.count) || 0;
    const unitPrice = Number(form.unitPrice) || 0;
    const seedlingCost = count * unitPrice;
    const totalCost = seedlingCost + (count * 2);
    const data: any = {
      subCompartmentId: form.subId, plantArea: Number(form.area) / 15,
      species: form.species as any, seedlingType: form.source as any, seedlingAge: '1-0',
      spacing: '2×2m', plantCount: count, seedlingCost, laborCost: count * 2, totalCost,
      survivalRate: Number(form.survivalRate) || 0, worker: '施工队',
      inspector: '验收员', inspectDate: form.surveyDate, planDate: form.workDate,
      actualDate: form.workDate, status: form.status as any,
    };
    if (editingId) updatePlanting(editingId, data);
    else addPlanting(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader title="苗木栽植" description="迹地更新与苗木栽植作业管理"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新增栽植</button>}
      />
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select className="form-select" value={speciesFilter} onChange={e => setSpeciesFilter(e.target.value)}>
            <option value="">全部树种</option>{SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部状态</option><option value="待审核">待审核</option><option value="审核中">审核中</option><option value="已通过">已通过</option><option value="已完成">已完成</option>
          </select>
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr>
                <th>记录编号</th><th>涉及小班</th><th>面积(亩)</th><th>树种</th><th>苗木来源</th>
                <th>栽植数量(株)</th><th>单价(元)</th><th>作业日期</th><th>成活率(%)</th>
                <th>调查日期</th><th>补植株数</th><th>状态</th><th>操作</th>
              </tr></thead>
              <tbody>{filtered.map(r => {
                const sub = subCompartments.find(s => s.id === r.subCompartmentId);
                const unitPrice = r.plantCount ? r.seedlingCost / r.plantCount : 0;
                return (
                  <tr key={r.id}>
                    <td className="font-medium text-forest-700">{r.id.slice(-8)}</td>
                    <td>{sub?.code || '-'}</td>
                    <td>{(r.plantArea * 15).toFixed(2)}</td>
                    <td>{r.species}</td>
                    <td>{r.seedlingType}</td>
                    <td>{r.plantCount}</td>
                    <td>{unitPrice.toFixed(2)}</td>
                    <td>{r.actualDate}</td>
                    <td>{r.survivalRate ?? '-'}</td>
                    <td>{r.inspectDate || '-'}</td>
                    <td>-</td>
                    <td><StatusTag status={STATUS_MAP[r.status] || 'draft'} label={r.status} /></td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => openModal(r)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deletePlanting(r.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑栽植' : '新增栽植'} size="xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div><label className="form-label">涉及小班</label>
            <select className="form-select" value={form.subId} onChange={e => setForm({ ...form, subId: e.target.value })}>
              {subCompartments.map(s => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
            </select>
          </div>
          <div><label className="form-label">树种</label>
            <select className="form-select" value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
              {SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="form-label">苗木来源</label><input className="form-input" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} /></div>
          <div><label className="form-label">面积(亩)</label><input type="number" step="0.01" className="form-input" value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} /></div>
          <div><label className="form-label">栽植数量(株)</label><input type="number" className="form-input" value={form.count} onChange={e => setForm({ ...form, count: e.target.value })} /></div>
          <div><label className="form-label">单价(元)</label><input type="number" step="0.01" className="form-input" value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: e.target.value })} /></div>
          <div><label className="form-label">作业日期</label><input type="date" className="form-input" value={form.workDate} onChange={e => setForm({ ...form, workDate: e.target.value })} /></div>
          <div><label className="form-label">成活率(%)</label><input type="number" max="100" className="form-input" value={form.survivalRate} onChange={e => setForm({ ...form, survivalRate: e.target.value })} /></div>
          <div><label className="form-label">调查日期</label><input type="date" className="form-input" value={form.surveyDate} onChange={e => setForm({ ...form, surveyDate: e.target.value })} /></div>
          <div><label className="form-label">补植株数</label><input type="number" className="form-input" value={form.replantCount} onChange={e => setForm({ ...form, replantCount: e.target.value })} /></div>
          <div><label className="form-label">状态</label>
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="待审核">待审核</option><option value="审核中">审核中</option><option value="已通过">已通过</option><option value="已完成">已完成</option>
            </select>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
