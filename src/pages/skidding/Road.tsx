import { useState } from 'react';
import { Plus, Edit2, Trash2, Route } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

const GRADE_OPTIONS = ['主干道', '支道', '临时道'];
const STATUS_MAP: any = { 优: 'completed', 良: 'approved', 中: 'pending', 差: 'rejected' };
const STATUS_LABEL: any = { 优: '优', 良: '良', 中: '中', 差: '差' };

export default function Road() {
  const { skiddingRoads, addSkiddingRoad, updateSkiddingRoad, deleteSkiddingRoad } = useAppStore();
  const [statusFilter, setStatusFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: '', name: '', startPoint: '', endPoint: '', length: '', width: '',
    grade: '支道', buildDate: new Date().toISOString().slice(0, 10), cost: '',
  });

  const filtered = skiddingRoads.filter(r => {
    if (statusFilter && STATUS_LABEL[r.condition] !== statusFilter) return false;
    if (gradeFilter && r.roadType !== gradeFilter) return false;
    return true;
  });

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({ code: item.code, name: item.name, startPoint: item.startPoint, endPoint: item.endPoint, length: String(item.length), width: String(item.width), grade: item.roadType, buildDate: item.buildDate, cost: '0' });
    } else {
      setEditingId(null);
      setForm({ code: '', name: '', startPoint: '', endPoint: '', length: '', width: '', grade: '支道', buildDate: new Date().toISOString().slice(0, 10), cost: '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) return;
    const data: any = {
      name: form.name, code: form.code, startPoint: form.startPoint, endPoint: form.endPoint,
      length: Number(form.length) || 0, width: Number(form.width) || 0,
      roadType: form.grade as any, surfaceType: '土路', capacity: 10,
      condition: '良', buildDate: form.buildDate, manager: '待指派',
    };
    if (editingId) updateSkiddingRoad(editingId, data);
    else addSkiddingRoad(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader title="集材道管理" description="管理林区集材道的开设与维护"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新开集材道</button>}
      />
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">全部路况</option><option value="优">优</option><option value="良">良</option><option value="中">中</option><option value="差">差</option>
          </select>
          <select className="form-select" value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}>
            <option value="">全部等级</option>{GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>道编号</th><th>道名称</th><th>起点</th><th>终点</th><th>长度(m)</th><th>宽度(m)</th><th>等级</th><th>建设费用(元)</th><th>开工日期</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>{filtered.map(r => (
                <tr key={r.id}>
                  <td className="font-medium text-forest-700">{r.code}</td>
                  <td>{r.name}</td><td>{r.startPoint}</td><td>{r.endPoint}</td>
                  <td>{(r.length * 1000).toFixed(0)}</td><td>{r.width}</td>
                  <td>{r.roadType}</td><td>0</td><td>{r.buildDate}</td>
                  <td><StatusTag status={STATUS_MAP[r.condition]} label={STATUS_LABEL[r.condition]} /></td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => openModal(r)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => deleteSkiddingRoad(r.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑集材道' : '新开集材道'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="form-label">道编号 *</label><input className="form-input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="如：JCD-001" /></div>
          <div><label className="form-label">道名称 *</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="form-label">起点</label><input className="form-input" value={form.startPoint} onChange={e => setForm({ ...form, startPoint: e.target.value })} /></div>
          <div><label className="form-label">终点</label><input className="form-input" value={form.endPoint} onChange={e => setForm({ ...form, endPoint: e.target.value })} /></div>
          <div><label className="form-label">长度(km)</label><input type="number" step="0.01" className="form-input" value={form.length} onChange={e => setForm({ ...form, length: e.target.value })} /></div>
          <div><label className="form-label">宽度(m)</label><input type="number" step="0.1" className="form-input" value={form.width} onChange={e => setForm({ ...form, width: e.target.value })} /></div>
          <div><label className="form-label">等级</label>
            <select className="form-select" value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
              {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div><label className="form-label">建设费用(元)</label><input type="number" className="form-input" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="form-label">开工日期</label><input type="date" className="form-input" value={form.buildDate} onChange={e => setForm({ ...form, buildDate: e.target.value })} /></div>
        </div>
      </Modal>
    </PageShell>
  );
}
