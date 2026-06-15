import { useState } from 'react';
import { Plus, ChevronDown, ChevronRight, Edit2, Trash2, Axe, PlusCircle, MinusCircle } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';

interface MaterialRow { spec: string; length: string; smallEnd: string; volume: string; quantity: string; }

export default function Cutting() {
  const { cuttingRecords, markedTrees, addCuttingRecord, updateCuttingRecord, deleteCuttingRecord } = useAppStore();
  const [dateFilter, setDateFilter] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    operator: '', assistant: '', workDate: new Date().toISOString().slice(0, 10),
    markTreeIds: [] as string[],
    materials: [{ spec: '', length: '', smallEnd: '', volume: '', quantity: '' }] as MaterialRow[],
  });

  const filtered = cuttingRecords.filter(r => {
    if (dateFilter && r.cutDate !== dateFilter) return false;
    if (operatorFilter && r.cutter !== operatorFilter) return false;
    return true;
  });

  const addMaterial = () => setForm({ ...form, materials: [...form.materials, { spec: '', length: '', smallEnd: '', volume: '', quantity: '' }] });
  const removeMaterial = (i: number) => setForm({ ...form, materials: form.materials.filter((_, idx) => idx !== i) });
  const updateMaterial = (i: number, field: keyof MaterialRow, val: string) => {
    const mats = [...form.materials];
    mats[i] = { ...mats[i], [field]: val };
    setForm({ ...form, materials: mats });
  };

  const toggleTree = (id: string) => {
    const ids = form.markTreeIds.includes(id) ? form.markTreeIds.filter(x => x !== id) : [...form.markTreeIds, id];
    setForm({ ...form, markTreeIds: ids });
  };

  const openModal = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setForm({
        operator: item.cutter, assistant: '', workDate: item.cutDate, markTreeIds: [item.markedTreeId],
        materials: item.logs.map((l: any) => ({ spec: l.specName, length: String(l.length), smallEnd: String(l.smallEndDiameter), volume: String(l.volume), quantity: String(l.count) })),
      });
    } else {
      setEditingId(null);
      setForm({ operator: '', assistant: '', workDate: new Date().toISOString().slice(0, 10), markTreeIds: [], materials: [{ spec: '', length: '', smallEnd: '', volume: '', quantity: '' }] });
    }
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!form.operator || form.markTreeIds.length === 0) return;
    const logs = form.materials.filter(m => m.spec).map(m => ({
      specName: m.spec, length: Number(m.length) || 0, smallEndDiameter: Number(m.smallEnd) || 0,
      count: Number(m.quantity) || 0, volume: Number(m.volume) || 0, use: '商品材',
    }));
    const totalVol = logs.reduce((s, l) => s + l.volume * l.count, 0);
    const data: any = {
      markedTreeId: form.markTreeIds[0], quotaId: markedTrees.find(m => m.id === form.markTreeIds[0])?.quotaId || '',
      cutDate: form.workDate, cutter: form.operator, logs, totalVolume: totalVol,
      outturnRate: 65, wasteVolume: 0, status: '已完成',
    };
    if (editingId) updateCuttingRecord(editingId, data);
    else addCuttingRecord(data);
    setModalOpen(false);
  };

  return (
    <PageShell>
      <PageHeader title="伐倒造材" description="油锯伐倒与造材作业记录管理"
        actions={<button onClick={() => openModal()} className="btn-primary"><Plus className="w-4 h-4" /> 新增作业</button>}
      />
      <div className="card-shadow p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="date" className="form-input" value={dateFilter} onChange={e => setDateFilter(e.target.value)} placeholder="作业日期" />
          <input className="form-input" value={operatorFilter} onChange={e => setOperatorFilter(e.target.value)} placeholder="油锯手姓名" />
        </div>
      </div>
      <div className="card-shadow overflow-hidden">
        {filtered.length === 0 ? <EmptyState type="search" /> : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th></th><th>记录编号</th><th>作业日期</th><th>油锯手</th><th>助手</th><th>伐株数</th><th>伐倒蓄积(m³)</th><th>主要材种</th><th>操作</th></tr></thead>
              <tbody>
                {filtered.map(r => (
                  <>
                    <tr key={r.id} className="cursor-pointer" onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}>
                      <td>{expandedId === r.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}</td>
                      <td className="font-medium text-forest-700">{r.id.slice(-8)}</td>
                      <td>{r.cutDate}</td>
                      <td>{r.cutter}</td>
                      <td>-</td>
                      <td>{r.logs.reduce((s, l) => s + l.count, 0)}</td>
                      <td>{r.totalVolume.toFixed(3)}</td>
                      <td>{r.logs[0]?.specName || '-'}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="flex gap-1">
                          <button onClick={() => openModal(r)} className="btn-ghost !p-1.5"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteCuttingRecord(r.id)} className="btn-ghost !p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === r.id && (
                      <tr key={r.id + '-exp'}><td colSpan={9} className="!bg-wood-50/50">
                        <div className="p-4">
                          <h4 className="font-medium mb-2 text-wood-700">造材规格明细</h4>
                          <table className="data-table">
                            <thead><tr><th>材种规格</th><th>长度(m)</th><th>小头径(cm)</th><th>单根材积</th><th>根数</th><th>小计体积</th></tr></thead>
                            <tbody>{r.logs.map((l, i) => (
                              <tr key={i}>
                                <td>{l.specName}</td><td>{l.length}</td><td>{l.smallEndDiameter}</td>
                                <td>{l.volume.toFixed(4)}</td><td>{l.count}</td><td>{(l.volume * l.count).toFixed(3)}</td>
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
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onConfirm={handleSubmit} title={editingId ? '编辑作业' : '新增作业'} size="xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div><label className="form-label">油锯手 *</label><input className="form-input" value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })} /></div>
          <div><label className="form-label">助手</label><input className="form-input" value={form.assistant} onChange={e => setForm({ ...form, assistant: e.target.value })} /></div>
          <div><label className="form-label">作业日期</label><input type="date" className="form-input" value={form.workDate} onChange={e => setForm({ ...form, workDate: e.target.value })} /></div>
        </div>
        <div className="mb-4">
          <label className="form-label">选择号树（多选）*</label>
          <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-1">
            {markedTrees.filter(m => !m.isCut).map(m => (
              <label key={m.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-forest-50 p-1 rounded">
                <input type="checkbox" checked={form.markTreeIds.includes(m.id)} onChange={() => toggleTree(m.id)} />
                <span>{m.serialNumber} - {m.species} ({m.dbh}cm)</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="form-label !mb-0">造材明细</label>
            <button type="button" onClick={addMaterial} className="btn-ghost text-forest-600 text-sm"><PlusCircle className="w-4 h-4" /> 添加</button>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>材种规格</th><th>长度(m)</th><th>小头径(cm)</th><th>单根材积</th><th>根数</th><th>操作</th></tr></thead>
              <tbody>{form.materials.map((m, i) => (
                <tr key={i}>
                  <td><input className="form-input !py-1" value={m.spec} onChange={e => updateMaterial(i, 'spec', e.target.value)} placeholder="如：4m长材" /></td>
                  <td><input type="number" className="form-input !py-1" value={m.length} onChange={e => updateMaterial(i, 'length', e.target.value)} /></td>
                  <td><input type="number" className="form-input !py-1" value={m.smallEnd} onChange={e => updateMaterial(i, 'smallEnd', e.target.value)} /></td>
                  <td><input type="number" step="0.0001" className="form-input !py-1" value={m.volume} onChange={e => updateMaterial(i, 'volume', e.target.value)} /></td>
                  <td><input type="number" className="form-input !py-1" value={m.quantity} onChange={e => updateMaterial(i, 'quantity', e.target.value)} /></td>
                  <td><button type="button" onClick={() => removeMaterial(i)} className="btn-ghost !p-1 text-red-500"><MinusCircle className="w-4 h-4" /></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
