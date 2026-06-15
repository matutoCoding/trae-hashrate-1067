import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/helpers';
import type { HarvestQuota, Status } from '@/types';

const STATUS_MAP: Record<string, any> = {
  '已通过': 'approved',
  '进行中': 'working',
  '待审核': 'pending',
  '审核中': 'pending',
  '已驳回': 'rejected',
  '已完成': 'completed',
  '已取消': 'cancelled',
};

const STATUS_OPTIONS: Status[] = ['待审核', '审核中', '已通过', '已驳回', '进行中', '已完成', '已取消'];
const PAGE_SIZE = 6;

interface FormState {
  year: string;
  compartmentIds: string[];
  applyVolume: string;
  approvedVolume: string;
  approvedOutturn: string;
  applicant: string;
  applyDate: string;
  remark: string;
  status: Status;
}

const defaultForm: FormState = {
  year: String(new Date().getFullYear()),
  compartmentIds: [],
  applyVolume: '',
  approvedVolume: '',
  approvedOutturn: '',
  applicant: '',
  applyDate: formatDate(new Date()),
  remark: '',
  status: '待审核',
};

export default function HarvestQuota() {
  const { compartments, harvestQuotas, addHarvestQuota, updateHarvestQuota, deleteHarvestQuota } = useAppStore();
  const [filterYear, setFilterYear] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);

  const years = useMemo(() => {
    const set = new Set<number>();
    harvestQuotas.forEach((q) => set.add(q.year));
    const current = new Date().getFullYear();
    for (let y = current - 2; y <= current + 1; y++) set.add(y);
    return Array.from(set).sort((a, b) => b - a);
  }, [harvestQuotas]);

  const filtered = useMemo(() => {
    return harvestQuotas.filter((q) => {
      const matchYear = !filterYear || String(q.year) === filterYear;
      const matchStatus = !filterStatus || q.status === filterStatus;
      return matchYear && matchStatus;
    });
  }, [harvestQuotas, filterYear, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getCompartmentNames = (compartmentId: string, subIds?: string[]) => {
    const c = compartments.find((x) => x.id === compartmentId);
    const base = c?.name || '-';
    if (subIds && subIds.length > 0) {
      return `${base} (${subIds.length}个小班)`;
    }
    return base;
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (item: HarvestQuota) => {
    setEditingId(item.id);
    setForm({
      year: String(item.year),
      compartmentIds: [item.compartmentId],
      applyVolume: String(item.approvedVolume),
      approvedVolume: String(item.approvedVolume),
      approvedOutturn: String(Math.round(item.approvedVolume * 0.65)),
      applicant: item.applicant,
      applyDate: item.approveDate || formatDate(new Date()),
      remark: item.remark || '',
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleConfirm = () => {
    if (form.compartmentIds.length === 0) return;
    const approvedVol = parseFloat(form.approvedVolume) || 0;
    const data = {
      year: parseInt(form.year) || new Date().getFullYear(),
      compartmentId: form.compartmentIds[0],
      subCompartmentIds: [],
      harvestType: '主伐' as const,
      harvestMethod: '皆伐' as const,
      approvedArea: 0,
      approvedVolume: approvedVol,
      approvedCount: 0,
      usedVolume: 0,
      usedCount: 0,
      applicant: form.applicant,
      approveDate: form.applyDate,
      expireDate: form.applyDate,
      status: form.status,
      remark: form.remark,
    };
    if (editingId) {
      updateHarvestQuota(editingId, data);
    } else {
      addHarvestQuota(data);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定删除该采伐限额申报吗？')) {
      deleteHarvestQuota(id);
    }
  };

  const toggleCompartment = (id: string) => {
    const exists = form.compartmentIds.includes(id);
    setForm({
      ...form,
      compartmentIds: exists
        ? form.compartmentIds.filter((x) => x !== id)
        : [...form.compartmentIds, id],
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="采伐限额申报"
        description="年度采伐限额的申报、审批与执行管理"
        actions={
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" />
            新增申报
          </button>
        }
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">年度</label>
            <select
              className="form-select"
              value={filterYear}
              onChange={(e) => { setFilterYear(e.target.value); setCurrentPage(1); }}
            >
              <option value="">全部年度</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>{y}年</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">申报状态</label>
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
            >
              <option value="">全部状态</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2 flex items-end gap-3">
            <button className="btn-primary flex-1">
              <Search className="w-4 h-4" />
              搜索
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState type="search" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>申报编号</th>
                    <th>年度</th>
                    <th>涉及林班</th>
                    <th>申请蓄积(m³)</th>
                    <th>批准蓄积(m³)</th>
                    <th>批准出材(m³)</th>
                    <th>申报人</th>
                    <th>申报日期</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((q, idx) => (
                    <tr key={q.id}>
                      <td className="font-medium text-wood-800">
                        SQ{q.year}{String(idx + 1).padStart(4, '0')}
                      </td>
                      <td>{q.year}年</td>
                      <td className="max-w-[180px] truncate" title={getCompartmentNames(q.compartmentId, q.subCompartmentIds)}>
                        {getCompartmentNames(q.compartmentId, q.subCompartmentIds)}
                      </td>
                      <td>{q.approvedVolume.toLocaleString()}</td>
                      <td className="font-medium text-forest-700">{q.approvedVolume.toLocaleString()}</td>
                      <td>{Math.round(q.approvedVolume * 0.65).toLocaleString()}</td>
                      <td>{q.applicant}</td>
                      <td>{q.approveDate || '-'}</td>
                      <td>
                        <StatusTag status={STATUS_MAP[q.status] || 'draft'} label={q.status} />
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            onClick={() => openEdit(q)}
                            title="编辑"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                            onClick={() => handleDelete(q.id)}
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
              <span className="text-sm text-wood-500">
                共 <span className="font-medium text-wood-700">{filtered.length}</span> 条，第 {currentPage}/{totalPages} 页
              </span>
              <div className="flex items-center gap-1">
                <button
                  className="p-2 rounded-lg border border-gray-200 text-wood-600 hover:bg-gray-50 disabled:opacity-40"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      p === currentPage ? 'bg-forest-500 text-white' : 'text-wood-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="p-2 rounded-lg border border-gray-200 text-wood-600 hover:bg-gray-50 disabled:opacity-40"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title={editingId ? '编辑采伐限额' : '新增采伐限额申报'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">年度</label>
              <select
                className="form-select"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              >
                {years.map((y) => (
                  <option key={y} value={String(y)}>{y}年</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">申报日期</label>
              <input
                type="date"
                className="form-input"
                value={form.applyDate}
                onChange={(e) => setForm({ ...form, applyDate: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="form-label">涉及林班 (可多选)</label>
            <div className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 max-h-40 overflow-y-auto space-y-2">
              {compartments.map((c) => (
                <label key={c.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white transition-colors">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded text-forest-600 focus:ring-forest-500"
                    checked={form.compartmentIds.includes(c.id)}
                    onChange={() => toggleCompartment(c.id)}
                  />
                  <span className="text-sm text-wood-700">{c.code} - {c.name}</span>
                  <span className="text-xs text-wood-400 ml-auto">{c.area}公顷 / {c.stockVolume.toLocaleString()}m³</span>
                </label>
              ))}
            </div>
            {form.compartmentIds.length === 0 && (
              <p className="text-xs text-red-500 mt-1">请至少选择一个林班</p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="form-label">申请蓄积(m³)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                value={form.applyVolume}
                onChange={(e) => setForm({ ...form, applyVolume: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">批准蓄积(m³)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                value={form.approvedVolume}
                onChange={(e) => setForm({ ...form, approvedVolume: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">批准出材(m³)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                value={form.approvedOutturn}
                onChange={(e) => setForm({ ...form, approvedOutturn: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">申报人</label>
              <input
                className="form-input"
                placeholder="请输入申报人姓名"
                value={form.applicant}
                onChange={(e) => setForm({ ...form, applicant: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">状态</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">备注</label>
            <textarea
              className="form-textarea"
              placeholder="请输入备注说明"
              value={form.remark}
              onChange={(e) => setForm({ ...form, remark: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
