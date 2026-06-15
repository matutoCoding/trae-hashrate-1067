import { cn } from '@/lib/utils';

type StatusType =
  | 'approved'
  | 'completed'
  | 'accepted'
  | 'pending'
  | 'working'
  | 'loading'
  | 'transit'
  | 'draft'
  | 'planted'
  | 'rejected'
  | 'cancelled'
  | 'shipped'
  | 'full'
  | 'marked';

interface StatusTagProps {
  status: StatusType;
  label?: string;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string; dot: string }> = {
  approved: {
    label: '已审批',
    className: 'bg-forest-50 text-forest-700 border-forest-200',
    dot: 'bg-forest-500',
  },
  completed: {
    label: '已完成',
    className: 'bg-forest-50 text-forest-700 border-forest-200',
    dot: 'bg-forest-500',
  },
  accepted: {
    label: '已验收',
    className: 'bg-forest-50 text-forest-700 border-forest-200',
    dot: 'bg-forest-500',
  },
  pending: {
    label: '待处理',
    className: 'bg-osmanthus-400/15 text-osmanthus-600 border-osmanthus-400/40',
    dot: 'bg-osmanthus-500',
  },
  working: {
    label: '进行中',
    className: 'bg-osmanthus-400/15 text-osmanthus-600 border-osmanthus-400/40',
    dot: 'bg-osmanthus-500',
  },
  loading: {
    label: '装车中',
    className: 'bg-osmanthus-400/15 text-osmanthus-600 border-osmanthus-400/40',
    dot: 'bg-osmanthus-500',
  },
  transit: {
    label: '运输中',
    className: 'bg-osmanthus-400/15 text-osmanthus-600 border-osmanthus-400/40',
    dot: 'bg-osmanthus-500',
  },
  draft: {
    label: '草稿',
    className: 'bg-wood-100 text-wood-700 border-wood-200',
    dot: 'bg-wood-500',
  },
  planted: {
    label: '已栽植',
    className: 'bg-wood-100 text-wood-700 border-wood-200',
    dot: 'bg-wood-500',
  },
  rejected: {
    label: '已驳回',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  cancelled: {
    label: '已取消',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  shipped: {
    label: '已发货',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
  full: {
    label: '已满额',
    className: 'bg-red-50 text-red-600 border-red-200',
    dot: 'bg-red-500',
  },
  marked: {
    label: '已标记',
    className: 'bg-red-50 text-red-600 border-red-200',
    dot: 'bg-red-500',
  },
};

export default function StatusTag({ status, label, className }: StatusTagProps) {
  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
      {label || config.label}
    </span>
  );
}
