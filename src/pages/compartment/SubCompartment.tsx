import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import type { SubCompartment, TreeSpecies } from '@/types';

const TREE_SPECIES: TreeSpecies[] = ['杉木', '马尾松', '湿地松', '樟树', '楠木', '栎树', '枫树', '桦树', '杨树', '桉树'];
const AGE_CLASSES = ['幼龄林', '中龄林', '近熟林', '成熟林', '过熟林'];
const SOIL_TYPES = ['山地黄壤', '山地黄棕壤', '红壤', '山地棕壤', '紫色土', '石灰土'];
const ASPECTS = ['东坡', '西坡', '南坡', '北坡', '东南坡', '西南坡', '东北坡', '西北坡'];
const PAGE_SIZE = 6;

interface SpeciesComponent {
  species: TreeSpecies;
  ratio: string;
}

interface FormState {
  compartmentId: string;
  code: string;
  area: string;
  slope: string;
  aspect: string;
  elevation: string;
  soilType: string;
  ageClass: string;
  volume: string;
  species: TreeSpecies;
  speciesComponents: SpeciesComponent[];
}

const defaultForm: FormState = {
  compartmentId: '',
  code: '',
  area: '',
  slope: '',
  aspect: '东坡',
  elevation: '',
  soilType: '山地黄壤',
  ageClass: '中龄林',
  volume: '',
  species: '杉木',
  speciesComponents: [{ species: '杉木', ratio: '100' }],
};

export default function SubCompartmentPage() {
  const { compartments, subCompartments, addSubCompartment, updateSubCompartment, deleteSubCompartment } = useAppStore();
  const [filterCompartmentId, setFilterCompartmentId] = useState('');
  const [searchCode, setSearchCode] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('');
  const [filterAgeClass, setFilterAgeClass] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);

  const filtered = useMemo(() => {
    return subCompartments.filter((s) => {
      const matchCmp = !filterCompartmentId || s.compartmentId === filterCompartmentId;
      const matchCode = !searchCode || s.code.toLowerCase().includes(searchCode.toLowerCase());
      const matchSpecies = !filterSpecies || s.species === filterSpecies;
      const matchAge = !filterAgeClass || s.ageClass === filterAgeClass;
      return matchCmp && matchCode && matchSpecies && matchAge;
    });
  }, [subCompartments, filterCompartmentId, searchCode, filterSpecies, filterAgeClass]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getCompartmentName = (id: string) => compartments.find((c) => c.id === id)?.name || '-';

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...defaultForm, compartmentId: compartments[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (item: SubCompartment) => {
    setEditingId(item.id);
    setForm({
      compartmentId: item.compartmentId,
      code: item.code,
      area: String(item.area),
      slope: String((item as any).slope || 0),
      aspect: (item as any).aspect || '东坡',
      elevation: String((item as any).elevation || 0),
      soilType: (item as any).soilType || '山地黄壤',
      ageClass: item.ageClass,
      volume: String(item.stockVolume),
      species: item.species,
      speciesComponents: [{ species: item.species, ratio: '100' }],
    });
    setModalOpen(true);
  };

  const handleConfirm = () => {
    if (!form.compartmentId || !form.code) return;
    const data = {
      compartmentId: form.compartmentId,
      code: form.code,
      name: form.code,
      area: parseFloat(form.area) || 0,
      slope: parseFloat(form.slope) || 0,
      aspect: form.aspect,
      elevation: parseFloat(form.elevation) || 0,
      soilType: form.soilType,
      ageClass: form.ageClass,
      species: form.species,
      stockVolume: parseFloat(form.volume) || 0,
      age: 0,
      density: 0,
      avgDbh: 0,
      avgHeight: 0,
      treeCount: 0,
      siteIndex: 0,
      protectionLevel: '普通',
      landType: '乔木林地',
    };
    if (editingId) {
      updateSubCompartment(editingId, data);
    } else {
      addSubCompartment(data);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定删除该小班吗？')) {
      deleteSubCompartment(id);
    }
  };

  const addSpeciesRow = () => {
    setForm({
      ...form,
      speciesComponents: [...form.speciesComponents, { species: '杉木', ratio: '' }],
    });
  };

  const removeSpeciesRow = (idx: number) => {
    const list = form.speciesComponents.filter((_, i) => i !== idx);
    setForm({ ...form, speciesComponents: list.length ? list : [{ species: '杉木', ratio: '100' }] });
  };

  const updateSpeciesRow = (idx: number, key: keyof SpeciesComponent, val: string) => {
    const list = [...form.speciesComponents];
    list[idx] = { ...list[idx], [key]: val };
    setForm({ ...form, speciesComponents: list });
  };

  return (
    <PageShell>
      <PageHeader
        title="小班建档"
        description="管理各林班下的小班详细档案"
        actions={
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" />
            新增小班
          </button>
        }
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="form-label">所属林班</label>
            <select
              className="form-select"
              value={filterCompartmentId}
              onChange={(e) => { setFilterCompartmentId(e.target.value); setCurrentPage(1); }}
            >
              <option value="">全部林班</option>
              {compartments.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">小班编号</label>
            <input
              className="form-input"
              placeholder="请输入编号"
              value={searchCode}
              onChange={(e) => { setSearchCode(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div>
            <label className="form-label">树种</label>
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
          <div>
            <label className="form-label">龄组</label>
            <select
              className="form-select"
              value={filterAgeClass}
              onChange={(e) => { setFilterAgeClass(e.target.value); setCurrentPage(1); }}
            >
              <option value="">全部龄组</option>
              {AGE_CLASSES.map((a) => (
                <option key={a} value={a}>{a}</option>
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
                    <th>小班编号</th>
                    <th>所属林班</th>
                    <th>面积(亩)</th>
                    <th>坡度(°)</th>
                    <th>坡向</th>
                    <th>海拔(m)</th>
                    <th>土壤类型</th>
                    <th>优势树种</th>
                    <th>蓄积量(m³)</th>
                    <th>龄组</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((s) => (
                    <tr key={s.id}>
                      <td className="font-medium text-wood-800">{s.code}</td>
                      <td>{getCompartmentName(s.compartmentId)}</td>
                      <td>{(s.area * 15).toFixed(1)}</td>
                      <td>{(s as any).slope || '-'}</td>
                      <td>{(s as any).aspect || '-'}</td>
                      <td>{(s as any).elevation || '-'}</td>
                      <td>{(s as any).soilType || '-'}</td>
                      <td>{s.species}</td>
                      <td>{s.stockVolume.toLocaleString()}</td>
                      <td>{s.ageClass}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            onClick={() => openEdit(s)}
                            title="编辑"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                            onClick={() => handleDelete(s.id)}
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
        title={editingId ? '编辑小班' : '新增小班'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">所属林班 *</label>
              <select
                className="form-select"
                value={form.compartmentId}
                onChange={(e) => setForm({ ...form, compartmentId: e.target.value })}
              >
                <option value="">请选择林班</option>
                {compartments.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">小班编号 *</label>
              <input
                className="form-input"
                placeholder="如 LB-001-01"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="form-label">面积(公顷)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">坡度(°)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                value={form.slope}
                onChange={(e) => setForm({ ...form, slope: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">坡向</label>
              <select
                className="form-select"
                value={form.aspect}
                onChange={(e) => setForm({ ...form, aspect: e.target.value })}
              >
                {ASPECTS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="form-label">海拔(m)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                value={form.elevation}
                onChange={(e) => setForm({ ...form, elevation: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">土壤类型</label>
              <select
                className="form-select"
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">龄组</label>
              <select
                className="form-select"
                value={form.ageClass}
                onChange={(e) => setForm({ ...form, ageClass: e.target.value })}
              >
                {AGE_CLASSES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">优势树种</label>
              <select
                className="form-select"
                value={form.species}
                onChange={(e) => setForm({ ...form, species: e.target.value as TreeSpecies })}
              >
                {TREE_SPECIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">蓄积量(m³)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                value={form.volume}
                onChange={(e) => setForm({ ...form, volume: e.target.value })}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="form-label mb-0">树种构成</label>
              <button
                type="button"
                onClick={addSpeciesRow}
                className="text-xs text-forest-600 hover:text-forest-700 font-medium"
              >
                + 添加
              </button>
            </div>
            <div className="space-y-2">
              {form.speciesComponents.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    className="form-select flex-1"
                    value={row.species}
                    onChange={(e) => updateSpeciesRow(idx, 'species', e.target.value)}
                  >
                    {TREE_SPECIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1 w-40">
                    <input
                      type="number"
                      className="form-input"
                      placeholder="占比%"
                      value={row.ratio}
                      onChange={(e) => updateSpeciesRow(idx, 'ratio', e.target.value)}
                    />
                    <span className="text-sm text-wood-500">%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSpeciesRow(idx)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
