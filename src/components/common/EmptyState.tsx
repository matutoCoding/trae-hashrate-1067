import { Inbox, Search, FileQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';

type EmptyType = 'default' | 'search' | 'nodata';

interface EmptyStateProps {
  type?: EmptyType;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const icons = {
  default: Inbox,
  search: Search,
  nodata: FileQuestion,
};

export default function EmptyState({
  type = 'default',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const Icon = icons[type];

  const defaultTitles = {
    default: '暂无数据',
    search: '未找到匹配结果',
    nodata: '数据不存在',
  };

  const defaultDescriptions = {
    default: '这里还没有内容，创建您的第一条记录吧',
    search: '尝试使用其他关键词搜索，或清除筛选条件',
    nodata: '该数据可能已被删除或您没有访问权限',
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in',
        className
      )}
    >
      <div className="w-20 h-20 rounded-full bg-wood-100 flex items-center justify-center mb-5">
        <Icon className="w-10 h-10 text-wood-400" />
      </div>
      <h3 className="text-lg font-semibold text-wood-700 mb-1.5">
        {title || defaultTitles[type]}
      </h3>
      <p className="text-sm text-wood-500 max-w-sm mb-6">
        {description || defaultDescriptions[type]}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}
