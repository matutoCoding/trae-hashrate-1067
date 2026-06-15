import { useState } from 'react';
import { Plus, Ruler, Edit2, Trash2 } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const SPECIES_OPTIONS = ['杉木', '马尾松', '湿地松', '樟树', '楠木'];
const GRADE_OPTIONS = ['特等', '一等', '二等', '三等', '等外'];
const STATUS_MAP: any = { 待审核: 'pending', 审核中: 'working', 已通过: 'approved', 已完成: 'completed' };

export default function Measure() {
  const { scalingRecords, yards, addScalingRecord, updateScalingRecord, deleteScalingRecord } = useAppStore();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [scalerFilter, setScalerFilter] = useState('');
  const [yardFilter, setYardFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: '', woodNumber: '', species: '杉木', length: '', diameter: '', volume: '',
    grade: '一等', scaler: '', scaleDate: new Date().toISOString().slice(0, 10), yardId: '',
  });

  const stats = {
    totalCount: scalingRecords.reduce((s, r) => s + r.totalCount, 0),
    totalVolume: scalingRecords.reduce((s, r) => s + r.totalVolume, 0),
    avgDiameter: scalingRecords.length ? scalingRecords.reduce((s, r) => s + r.logs.reduce((a, l) => a + l.smallEndDiameter, 0), 0) / Math.max(1, scalingRecords.reduce((s, r) => s + r.logs.length, 0)) : 0,
  };

  const filtered = scalingRecords.filter(r => {
    if (dateFrom && r.checkDate < dateFrom) return false;
    if (dateTo && r.checkDate > dateTo) return false;
    if (speciesFilter && r.species !== speciesFilter) return false;
    if (gradeFilter && r.grade !== gradeFilter) return false;
    if (scalerFilter && !r.scaler.includes(scalerFilter)) return false;
    if (yardFilter && r.yardId !== yardFilter) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      const log = item.logs[0] || {};
      setForm({ code: item.recordNo, woodNumber: String(log.logNumber || ''), species: item.species, length: String(log.length || ''), diameter: String(log.smallEndDiameter || ''), volume: String(item.totalVolume), grade: item.grade, scaler: item.scaler, scaleDate: item.checkDate, yardId: item.yardId });
    } else {
      setEditingId(null);
      setForm({ code: 'JC' + Date.now().toString().slice(-6), woodNumber: '', species: '杉木', length: '', diameter: '', volume: '', grade: '一等', scaler: '', scaleDate: new Date().toISOString().slice(0, 10), yardId: yards[0]?.id || '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.code) return;
    const logs = [{ logNumber: Number(form.woodNumber) || 1, smallEndDiameter: Number(form.diameter) || 0, length: Number(form.length) || 0, volume: Number(form.volume) || 0 }];
    const data: any = {
      recordNo: form.code, yardId: form.yardId, species: form.species as any, grade: form.grade as any,
      logs, totalCount: 1, totalVolume: Number(form.volume) || 0, scaler: form.scaler,
      checkDate: form.scaleDate, status: '已完成',
    };
    if (editingId) updateScalingRecord(editingId, data);
    else addScalingRecord(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader title="原木检尺" description="原木打号、检尺与等级评定管理"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新增检尺</button>}
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div className="card-shadow p-4"><p className="stat-label">总根数</p><p className="stat-value text-forest-600">{stats.totalCount} <span className="text-base">根</span></p></div>
        <div className="card-shadow p-4"><p className="stat-label">总材积</p><p className="stat-value text-wood-600">{stats.totalVolume.toFixed(2)} <span className="text-base">m³</span></p></div>
        <div className="card-shadow p-4"><p className="stat-label">平均径级</p><p className="stat-value text-osmanthus-600">{stats.avgDiameter.toFixed(1)} <span className="text-base">cm</span></p></div>
      </div>
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <input type="date" className="form-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} placeholder="开始日期" />
          <input type="date" className="form-input" value={dateTo} onChange={e => setDateTo(e.target.value)} placeholder="结束日期" />
          <select className="form-select" value={speciesFilter} onChange={e => setSpeciesFilter(e.target.value)}>
            <option value="">全部树种</option>{SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-select" value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}>
            <option value="">全部等级</option>{GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <input className="form-input" value={scalerFilter} onChange={e => setScalerFilter(e.target.value)} placeholder="检尺员" />
          <select className="form-select" value={yardFilter} onChange={e => setYardFilter(e.target.value)}>
            <option value="">全部楞位</option>{yards.map(y => <option key={y.id} value={y.id}>{y.code}</option>)}
          </select>
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>检尺单号</th><th>原木编号</th><th>树种</th><th>长度(m)</th><th>检尺径(cm)</th><th>材积(m³)</th><th>等级</th><th>检尺员</th><th>检尺日期</th><th>楞位</th><th>操作</th></tr></thead>
              <tbody>{filtered.map(r => {
                const log = (r.logs[0] || { logNumber: 0, length: 0, smallEndDiameter: 0 }) as any;
                const yard = yards.find(y => y.id === r.yardId);
                return (
                  <tr key={r.id}>
                    <td className="font-medium text-forest-700">{r.recordNo}</td>
                    <td>{log.logNumber || '-'}</td><td>{r.species}</td>
                    <td>{log.length}</td><td>{log.smallEndDiameter}</td>
                    <td>{r.totalVolume.toFixed(4)}</td>
                    <td><StatusTag status={r.grade === '特等' || r.grade === '一等' ? 'completed' : r.grade === '等外' ? 'rejected' : 'pending'} label={r.grade} /></td>
                    <td>{r.scaler}</td><td>{r.checkDate}</td>
                    <td>{yard?.code || '-'}</td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => openModal(r)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteScalingRecord(r.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑检尺' : '新增检尺'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="form-label">检尺单号</label><input className="form-input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /></div>
          <div><label className="form-label">原木编号</label><input className="form-input" value={form.woodNumber} onChange={e => setForm({ ...form, woodNumber: e.target.value })} /></div>
          <div><label className="form-label">树种</label>
            <select className="form-select" value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
              {SPECIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="form-label">等级</label>
            <select className="form-select" value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
              {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div><label className="form-label">长度(m)</label><input type="number" step="0.1" className="form-input" value={form.length} onChange={e => setForm({ ...form, length: e.target.value })} /></div>
          <div><label className="form-label">检尺径(cm)</label><input type="number" className="form-input" value={form.diameter} onChange={e => setForm({ ...form, diameter: e.target.value })} /></div>
          <div><label className="form-label">材积(m³)</label><input type="number" step="0.0001" className="form-input" value={form.volume} onChange={e => setForm({ ...form, volume: e.target.value })} /></div>
          <div><label className="form-label">楞位</label>
            <select className="form-select" value={form.yardId} onChange={e => setForm({ ...form, yardId: e.target.value })}>
              {yards.map(y => <option key={y.id} value={y.id}>{y.code} {y.name}</option>)}
            </select>
          </div>
          <div><label className="form-label">检尺员</label><input className="form-input" value={form.scaler} onChange={e => setForm({ ...form, scaler: e.target.value })} /></div>
          <div><label className="form-label">检尺日期</label><input type="date" className="form-input" value={form.scaleDate} onChange={e => setForm({ ...form, scaleDate: e.target.value })} /></div>
        </div>
      </Modal>
    </PageShell>
  );
}
