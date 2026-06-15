import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import type { Compartment, TreeSpecies, Status } from '@/types';

const TREE_SPECIES: TreeSpecies[] = ['杉木', '马尾松', '湿地松', '樟树', '楠木', '栎树', '枫树', '桦树', '杨树', '桉树'];
const STATUS_OPTIONS: Status[] = ['待审核', '审核中', '已通过', '已驳回', '进行中', '已完成', '已取消'];
const COMPARTMENT_STATUS_MAP: Record<string, any> = {
  '已通过': 'approved',
  '进行中': 'working',
  '待审核': 'pending',
  '审核中': 'pending',
  '已驳回': 'rejected',
  '已完成': 'completed',
  '已取消': 'cancelled',
};

const PAGE_SIZE = 6;

interface FormState {
  code: string;
  name: string;
  area: string;
  location: string;
  dominantSpecies: TreeSpecies;
  status: Status;
}

const defaultForm: FormState = {
  code: '',
  name: '',
  area: '',
  location: '',
  dominantSpecies: '杉木',
  status: '待审核',
};

export default function CompartmentIndex() {
  const { compartments, subCompartments, addCompartment, updateCompartment, deleteCompartment } = useAppStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [detailId, setDetailId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return compartments.filter((c) => {
      const matchKeyword =
        !searchKeyword ||
        c.code.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        c.name.toLowerCase().includes(searchKeyword.toLowerCase());
      const matchStatus = !filterStatus || (c as any).status === filterStatus;
      const matchSpecies = !filterSpecies || c.dominantSpecies === filterSpecies;
      return matchKeyword && matchStatus && matchSpecies;
    });
  }, [compartments, searchKeyword, filterStatus, filterSpecies]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getSubCount = (cmpId: string) => subCompartments.filter((s) => s.compartmentId === cmpId).length;

  const openAdd = () => {
    setEditingId(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (item: Compartment) => {
    setEditingId(item.id);
    setForm({
      code: item.code,
      name: item.name,
      area: String(item.area),
      location: item.location,
      dominantSpecies: item.dominantSpecies,
      status: (item as any).status || '待审核',
    });
    setModalOpen(true);
  };

  const handleConfirm = () => {
    if (!form.code || !form.name) return;
    const data = {
      code: form.code,
      name: form.name,
      area: parseFloat(form.area) || 0,
      location: form.location,
      dominantSpecies: form.dominantSpecies,
      status: form.status,
      elevation: 0,
      slope: 0,
      aspect: '',
      soilType: '',
      forestType: '',
      stockVolume: 0,
      treeCount: 0,
      manager: '',
    };
    if (editingId) {
      updateCompartment(editingId, data);
    } else {
      addCompartment(data);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定删除该林班吗？')) {
      deleteCompartment(id);
    }
  };

  const detailItem = detailId ? compartments.find((c) => c.id === detailId) : null;
  const detailSubs = detailId ? subCompartments.filter((s) => s.compartmentId === detailId) : [];

  return (
    <PageShell>
      <PageHeader
        title="林班区划"
        description="管理林场所有林班的基础信息"
        actions={
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" />
            新增林班
          </button>
        }
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">林班名称/编号</label>
            <input
              className="form-input"
              placeholder="请输入关键词"
              value={searchKeyword}
              onChange={(e) => { setSearchKeyword(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div>
            <label className="form-label">状态</label>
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
          <div>
            <label className="form-label">优势树种</label>
            <select
              className="form-select"
              value={filterSpecies}
              onChange={(e) => { setFilterSpecies(e.target.value); setCurrentPage(1); }}
            >
              <option value="">全部树种</option>
              {TREE_SPECIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full">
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
                    <th>林班编号</th>
                    <th>林班名称</th>
                    <th>面积(公顷)</th>
                    <th>位置</th>
                    <th>小班数</th>
                    <th>总蓄积量(m³)</th>
                    <th>优势树种</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((c) => (
                    <tr key={c.id}>
                      <td className="font-medium text-wood-800">{c.code}</td>
                      <td>{c.name}</td>
                      <td>{c.area.toFixed(2)}</td>
                      <td className="max-w-[160px] truncate" title={c.location}>{c.location}</td>
                      <td>{getSubCount(c.id)}</td>
                      <td>{c.stockVolume.toLocaleString()}</td>
                      <td>{c.dominantSpecies}</td>
                      <td>
                        <StatusTag status={COMPARTMENT_STATUS_MAP[(c as any).status] || 'draft'} label={(c as any).status || '待审核'} />
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded-lg text-forest-600 hover:bg-forest-50 transition-colors"
                            onClick={() => setDetailId(c.id)}
                            title="查看"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            onClick={() => openEdit(c)}
                            title="编辑"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                            onClick={() => handleDelete(c.id)}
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
                      p === currentPage
                        ? 'bg-forest-500 text-white'
                        : 'text-wood-600 hover:bg-gray-50'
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
        title={editingId ? '编辑林班' : '新增林班'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">林班编号 *</label>
              <input
                className="form-input"
                placeholder="如 LB-009"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">林班名称 *</label>
              <input
                className="form-input"
                placeholder="如 朝阳山林班"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">面积(公顷)</label>
              <input
                type="number"
                className="form-input"
                placeholder="请输入面积"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">优势树种</label>
              <select
                className="form-select"
                value={form.dominantSpecies}
                onChange={(e) => setForm({ ...form, dominantSpecies: e.target.value as TreeSpecies })}
              >
                {TREE_SPECIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">位置</label>
            <input
              className="form-input"
              placeholder="请输入地理位置"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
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
      </Modal>

      <Modal
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title={`林班详情 - ${detailItem?.name || ''}`}
        showFooter={false}
        size="lg"
      >
        {detailItem && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">林班编号</p>
                <p className="font-semibold text-wood-800">{detailItem.code}</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">面积(公顷)</p>
                <p className="font-semibold text-wood-800">{detailItem.area.toFixed(2)}</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">总蓄积量</p>
                <p className="font-semibold text-wood-800">{detailItem.stockVolume.toLocaleString()} m³</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">优势树种</p>
                <p className="font-semibold text-wood-800">{detailItem.dominantSpecies}</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">负责人</p>
                <p className="font-semibold text-wood-800">{detailItem.manager || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-gray-50">
                <p className="text-xs text-wood-500 mb-1">状态</p>
                <StatusTag status={COMPARTMENT_STATUS_MAP[(detailItem as any).status] || 'draft'} label={(detailItem as any).status || '待审核'} />
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-wood-800 mb-3">包含小班 ({detailSubs.length})</h4>
              {detailSubs.length === 0 ? (
                <p className="text-sm text-wood-400 py-6 text-center">暂无小班数据</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>小班编号</th>
                        <th>面积(公顷)</th>
                        <th>树种</th>
                        <th>龄组</th>
                        <th>蓄积量(m³)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailSubs.map((s) => (
                        <tr key={s.id}>
                          <td>{s.code}</td>
                          <td>{s.area.toFixed(2)}</td>
                          <td>{s.species}</td>
                          <td>{s.ageClass}</td>
                          <td>{s.stockVolume.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PageShell>
  );
}
