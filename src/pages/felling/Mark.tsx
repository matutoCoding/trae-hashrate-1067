import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, TreePine } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const SPECIES_OPTIONS = ['杉木', '马尾松', '湿地松', '樟树', '楠木', '栎树'];
const STATUS_OPTIONS = [
  { value: 'marked', label: '已挂牌' },
  { value: 'cut', label: '已伐倒' },
  { value: 'scaled', label: '已检尺' },
];

export default function Mark() {
  const { markedTrees, harvestQuotas, subCompartments, addMarkedTree, updateMarkedTree, deleteMarkedTree } = useAppStore();
  const [quotaFilter, setQuotaFilter] = useState('');
  const [subFilter, setSubFilter] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    quotaId: '', subId: '', treeNumber: '', species: '杉木',
    dbh: '', height: '', volume: '', marker: '', markDate: new Date().toISOString().slice(0, 10),
  });

  const getStatus = (t: any) => t.isCut ? (t.cutDate ? 'scaled' : 'cut') : 'marked';
  const getStatusLabel = (s: string) => STATUS_OPTIONS.find(o => o.value === s)?.label || s;

  const filtered = markedTrees.filter(t => {
    if (quotaFilter && t.quotaId !== quotaFilter) return false;
    if (subFilter && t.subCompartmentId !== subFilter) return false;
    if (speciesFilter && t.species !== speciesFilter) return false;
    if (statusFilter && getStatus(t) !== statusFilter) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({
        quotaId: item.quotaId, subId: item.subCompartmentId, treeNumber: item.serialNumber,
        species: item.species, dbh: String(item.dbh), height: String(item.height),
        volume: String(item.volume), marker: item.marker, markDate: item.markDate,
      });
    } else {
      setEditingId(null);
      setForm({ quotaId: '', subId: '', treeNumber: '', species: '杉木', dbh: '', height: '', volume: '', marker: '', markDate: new Date().toISOString().slice(0, 10) });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.quotaId || !form.subId || !form.treeNumber) return;
    const data: any = {
      quotaId: form.quotaId, subCompartmentId: form.subId, serialNumber: form.treeNumber,
      species: form.species as any, dbh: Number(form.dbh) || 0, height: Number(form.height) || 0,
      volume: Number(form.volume) || 0, marker: form.marker, markDate: form.markDate,
      quality: '一等材', isCut: false,
    };
    if (editingId) updateMarkedTree(editingId, data);
    else addMarkedTree(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader
        title="号树挂牌"
        description="管理采伐区域内的号树挂牌记录"
        actions={
          <button onClick={() => openModal()} className="btn-primary">
            <Plus className="w-4 h-4" /> 新增号树
          </button>
        }
      />

      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select className="form-select" value={quotaFilter} onChange={e => setQuotaFilter(e.target.value)}>
            <option value="">全部采伐限额</option>
            {harvestQuotas.map(q => <option key={q.id} value={q.id}>{`${q.year}年-${q.harvestType}`}</option>)}
          </select>
          <select className="form-select" value={subFilter} onChange={e => setSubFilter(e.target.value)}>
            <option value="">全部小班</option>
            {subCompartments.map(s => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
          </select>
          <select className="form-select" value={speciesFilter} onChange={e => setSpeciesFilter(e.target.value)}>
            <option value="">全部树种</option>
            {SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部状态</option>
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState type="search" />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>树号</th><th>所属限额</th><th>小班</th><th>树种</th><th>胸径(cm)</th>
                  <th>树高(m)</th><th>蓄积(m³)</th><th>挂号人</th><th>挂号日期</th><th>状态</th><th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const quota = harvestQuotas.find(q => q.id === t.quotaId);
                  const sub = subCompartments.find(s => s.id === t.subCompartmentId);
                  const status = getStatus(t);
                  return (
                    <tr key={t.id}>
                      <td className="font-medium text-forest-700">{t.serialNumber}</td>
                      <td>{quota ? `${quota.year}年` : '-'}</td>
                      <td>{sub?.code || '-'}</td>
                      <td>{t.species}</td>
                      <td>{t.dbh}</td>
                      <td>{t.height}</td>
                      <td>{t.volume.toFixed(3)}</td>
                      <td>{t.marker}</td>
                      <td>{t.markDate}</td>
                      <td><StatusTag status={status as any} label={getStatusLabel(status)} /></td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => openModal(t)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteMarkedTree(t.id)} className="btn-ghost !p-1.5 text-red-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑号树' : '新增号树'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">采伐限额 *</label>
            <select className="form-select" value={form.quotaId} onChange={e => setForm({ ...form, quotaId: e.target.value })}>
              <option value="">请选择</option>
              {harvestQuotas.map(q => <option key={q.id} value={q.id}>{q.year}年-{q.harvestType}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">小班 *</label>
            <select className="form-select" value={form.subId} onChange={e => setForm({ ...form, subId: e.target.value })}>
              <option value="">请选择</option>
              {subCompartments.map(s => <option key={s.id} value={s.id}>{s.code} {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">树号 *</label>
            <input className="form-input" value={form.treeNumber} onChange={e => setForm({ ...form, treeNumber: e.target.value })} placeholder="如：SH-001" />
          </div>
          <div>
            <label className="form-label">树种</label>
            <select className="form-select" value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
              {SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">胸径(cm)</label>
            <input type="number" className="form-input" value={form.dbh} onChange={e => setForm({ ...form, dbh: e.target.value })} />
          </div>
          <div>
            <label className="form-label">树高(m)</label>
            <input type="number" step="0.1" className="form-input" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
          </div>
          <div>
            <label className="form-label">蓄积(m³)</label>
            <input type="number" step="0.001" className="form-input" value={form.volume} onChange={e => setForm({ ...form, volume: e.target.value })} />
          </div>
          <div>
            <label className="form-label">挂号人</label>
            <input className="form-input" value={form.marker} onChange={e => setForm({ ...form, marker: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="form-label">挂号日期</label>
            <input type="date" className="form-input" value={form.markDate} onChange={e => setForm({ ...form, markDate: e.target.value })} />
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
