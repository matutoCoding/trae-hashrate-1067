import { useState, useMemo } from 'react';
import { Plus, Eye, Trash2, FileText, Calculator } from 'lucide-react';
import PageShell from '@/pages/PageShell';
import PageHeader from '@/components/common/PageHeader';
import Modal from '@/components/common/Modal';
import StatusTag from '@/components/common/StatusTag';
import EmptyState from '@/components/common/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/helpers';
import type { VolumeCalculate, Status } from '@/types';

const METHODS = [
  { value: 'formula', label: '公式法' },
  { value: 'sample', label: '抽样调查法' },
  { value: 'table', label: '数表法' },
];

const STATUS_MAP: Record<string, any> = {
  '已通过': 'approved',
  '进行中': 'working',
  '待审核': 'pending',
  '审核中': 'pending',
  '已驳回': 'rejected',
  '已完成': 'completed',
  '已取消': 'cancelled',
};

const TIMBER_TYPES = [
  { name: '大径原木', rate: 0.25 },
  { name: '中径原木', rate: 0.3 },
  { name: '小径原木', rate: 0.2 },
  { name: '薪材', rate: 0.15 },
  { name: '废材', rate: 0.1 },
];

interface FormState {
  name: string;
  method: string;
  subIds: string[];
  outturnRate: string;
  status: Status;
}

const defaultForm: FormState = {
  name: '',
  method: 'formula',
  subIds: [],
  outturnRate: '65',
  status: '待审核',
};

export default function VolumeCalculate() {
  const {
    subCompartments,
    volumeCalculates,
    compartments,
    addVolumeCalculate,
    deleteVolumeCalculate,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(defaultForm);

  const selectedCalc = selectedId ? volumeCalculates.find((v) => v.id === selectedId) : null;

  const calcList = useMemo(() => {
    return volumeCalculates.map((v) => {
      const sub = subCompartments.find((s) => s.id === v.subCompartmentId);
      const cmpName = sub
        ? compartments.find((c) => c.id === sub.compartmentId)?.name || ''
        : '';
      return {
        ...v,
        methodLabel: METHODS.find((m) => v.status === '已通过' || true ? true : false)?.label || '公式法',
        cmpName,
        subName: sub?.name || '-',
        subArea: sub?.area || 0,
      };
    });
  }, [volumeCalculates, subCompartments, compartments]);

  const detailData = useMemo(() => {
    if (!selectedCalc) return null;
    const sub = subCompartments.find((s) => s.id === selectedCalc.subCompartmentId);
    const cmp = sub ? compartments.find((c) => c.id === sub.compartmentId) : null;
    const rate = (selectedCalc.avgDbh && selectedCalc.avgHeight) ? 0.65 : (parseFloat(form.outturnRate) || 65) / 100;
    const actualRate = 0.65;

    const subDetail = sub
      ? [
          {
            code: sub.code,
            area: sub.area,
            species: sub.species,
            perHectare: selectedCalc.volumePerHectare || Math.round(sub.stockVolume / sub.area),
            total: selectedCalc.calculatedVolume || sub.stockVolume,
          },
        ]
      : [];

    const outturnData = TIMBER_TYPES.map((t) => {
      const vol = (selectedCalc.calculatedVolume || 0) * t.rate;
      return {
        name: t.name,
        rate: (t.rate * 100).toFixed(0),
        volume: Math.round(vol * 100) / 100,
      };
    });

    return {
      calc: selectedCalc,
      sub,
      cmp,
      subDetail,
      outturnData,
      outturnRate: (actualRate * 100).toFixed(1),
      totalOutturn: Math.round((selectedCalc.calculatedVolume || 0) * actualRate * 100) / 100,
    };
  }, [selectedCalc, subCompartments, compartments, form.outturnRate]);

  const openCreate = () => {
    setForm(defaultForm);
    setModalOpen(true);
  };

  const handleConfirm = () => {
    if (!form.name || form.subIds.length === 0) return;
    const subId = form.subIds[0];
    const sub = subCompartments.find((s) => s.id === subId);
    const data = {
      subCompartmentId: subId,
      quotaId: '',
      calculateDate: formatDate(new Date()),
      sampleArea: 0.06,
      sampleTrees: [],
      calculatedVolume: sub?.stockVolume || 0,
      calculatedCount: sub?.treeCount || 0,
      avgDbh: sub?.avgDbh || 0,
      avgHeight: sub?.avgHeight || 0,
      volumePerHectare: sub ? Math.round(sub.stockVolume / sub.area) : 0,
      countPerHectare: sub ? Math.round(sub.treeCount / sub.area) : 0,
      surveyor: '林调员-' + (form.method === 'formula' ? '系统' : '现场'),
      status: form.status,
      remark: form.name,
    };
    addVolumeCalculate(data as any);
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定删除该测算记录吗？')) {
      deleteVolumeCalculate(id);
      if (selectedId === id) setSelectedId(null);
    }
  };

  const toggleSub = (id: string) => {
    const exists = form.subIds.includes(id);
    setForm({
      ...form,
      subIds: exists ? form.subIds.filter((x) => x !== id) : [...form.subIds, id],
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="林木蓄积测算"
        description="通过不同方法测算小班林木蓄积量"
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" />
            新建测算
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-wood-800">测算列表</h3>
            <p className="text-xs text-wood-400 mt-0.5">共 {volumeCalculates.length} 条记录</p>
          </div>
          <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
            {calcList.length === 0 ? (
              <EmptyState type="search" />
            ) : (
              <div className="divide-y divide-gray-100">
                {calcList.map((v) => {
                  const isActive = selectedId === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`p-4 cursor-pointer transition-all ${
                        isActive
                          ? 'bg-forest-50/60 border-l-4 border-forest-500'
                          : 'hover:bg-gray-50 border-l-4 border-transparent'
                      }`}
                      onClick={() => setSelectedId(v.id)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Calculator className={`w-4 h-4 ${isActive ? 'text-forest-600' : 'text-wood-400'}`} />
                            <h4 className={`font-medium truncate ${isActive ? 'text-forest-700' : 'text-wood-700'}`}>
                              {v.remark || `${v.subName}测算`}
                            </h4>
                          </div>
                          <div className="text-xs text-wood-500 space-y-0.5">
                            <p>方法：{v.methodLabel || '公式法'}</p>
                            <p>{v.cmpName} · {v.subName}</p>
                            <p>总面积：{v.subArea.toFixed(2)} 公顷</p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm">
                              总蓄积 <span className="font-semibold text-wood-800">
                                {v.calculatedVolume.toLocaleString()}
                              </span> m³
                            </span>
                            <StatusTag status={STATUS_MAP[v.status] || 'draft'} label={v.status} />
                          </div>
                        </div>
                        <button
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                          onClick={(e) => { e.stopPropagation(); handleDelete(v.id); }}
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          {!detailData ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-full">
              <EmptyState
                type="nodata"
                title="请选择测算记录"
                description="点击左侧列表中的测算记录查看详细信息"
                action={
                  <button onClick={() => calcList.length > 0 && setSelectedId(calcList[0].id)} className="btn-primary">
                    <Eye className="w-4 h-4" />
                    查看第一条
                  </button>
                }
              />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center shadow-md">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-wood-800">
                        {detailData.calc.remark || '蓄积测算详情'}
                      </h3>
                      <p className="text-sm text-wood-500 mt-0.5">
                        测算日期：{detailData.calc.calculateDate} · 调查人：{detailData.calc.surveyor}
                      </p>
                    </div>
                  </div>
                  <StatusTag status={STATUS_MAP[detailData.calc.status] || 'draft'} label={detailData.calc.status} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-forest-50/50">
                    <p className="text-xs text-wood-500 mb-1">所属林班</p>
                    <p className="font-semibold text-wood-800 truncate">{detailData.cmp?.name || '-'}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-forest-50/50">
                    <p className="text-xs text-wood-500 mb-1">小班</p>
                    <p className="font-semibold text-wood-800">{detailData.sub?.name || '-'}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-osmanthus-50/50">
                    <p className="text-xs text-wood-500 mb-1">测算蓄积</p>
                    <p className="font-semibold text-wood-800">{detailData.calc.calculatedVolume.toLocaleString()} m³</p>
                  </div>
                  <div className="p-4 rounded-xl bg-osmanthus-50/50">
                    <p className="text-xs text-wood-500 mb-1">综合出材率</p>
                    <p className="font-semibold text-forest-700">{detailData.outturnRate}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-semibold text-wood-800 mb-4">小班蓄积明细</h3>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>小班编号</th>
                        <th>面积(公顷)</th>
                        <th>树种</th>
                        <th>单位蓄积(m³/公顷)</th>
                        <th>总蓄积(m³)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.subDetail.map((s, i) => (
                        <tr key={i}>
                          <td className="font-medium text-wood-800">{s.code}</td>
                          <td>{s.area.toFixed(2)}</td>
                          <td>{s.species}</td>
                          <td>{s.perHectare.toLocaleString()}</td>
                          <td className="font-medium text-forest-700">{s.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-wood-800">出材量计算结果</h3>
                  <div className="text-sm text-wood-600">
                    总出材量：<span className="font-bold text-forest-700 text-lg">
                      {detailData.totalOutturn.toLocaleString()}
                    </span> m³
                  </div>
                </div>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>材种</th>
                        <th>出材率</th>
                        <th>出材量(m³)</th>
                        <th>占比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.outturnData.map((t, i) => (
                        <tr key={i}>
                          <td className="font-medium text-wood-800">{t.name}</td>
                          <td>{t.rate}%</td>
                          <td className="font-medium text-wood-700">{t.volume.toLocaleString()}</td>
                          <td>
                            <div className="w-full max-w-[120px]">
                              <div className="h-2 bg-wood-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-forest-400 to-forest-600 rounded-full"
                                  style={{ width: `${t.rate}%` }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        title="新建蓄积测算"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">测算名称 *</label>
              <input
                className="form-input"
                placeholder="如：东风岭2小班2026年度测算"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">测算方法</label>
              <select
                className="form-select"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              >
                {METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">选择小班 (可多选) *</label>
            <div className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 max-h-48 overflow-y-auto space-y-2">
              {subCompartments.map((s) => {
                const cmp = compartments.find((c) => c.id === s.compartmentId);
                return (
                  <label key={s.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white transition-colors">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-forest-600 focus:ring-forest-500"
                      checked={form.subIds.includes(s.id)}
                      onChange={() => toggleSub(s.id)}
                    />
                    <span className="text-sm font-medium text-wood-700">{s.code}</span>
                    <span className="text-sm text-wood-500 truncate">{s.name}</span>
                    <span className="text-xs text-wood-400 ml-auto">
                      {cmp?.name || '-'} · {s.area}公顷 · {s.species}
                    </span>
                  </label>
                );
              })}
            </div>
            {form.subIds.length === 0 && (
              <p className="text-xs text-red-500 mt-1">请至少选择一个小班</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">预计出材率(%)</label>
              <input
                type="number"
                className="form-input"
                placeholder="65"
                value={form.outturnRate}
                onChange={(e) => setForm({ ...form, outturnRate: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">状态</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
              >
                {['待审核', '审核中', '已通过', '已驳回'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
