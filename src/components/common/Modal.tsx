import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  children: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  confirmLoading?: boolean;
  showFooter?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmText = '确认',
  cancelText = '取消',
  confirmLoading = false,
  showFooter = true,
  className,
  size = 'md',
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-wood-900/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative bg-white rounded-2xl shadow-2xl w-full mx-4 animate-slide-up',
          sizeClasses[size],
          className
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-wood-100">
          <h3 className="text-lg font-semibold text-wood-800">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-wood-500 hover:bg-wood-100 hover:text-wood-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">{children}</div>

        {showFooter && (
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-wood-100 bg-wood-50/50 rounded-b-2xl">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-wood-700 bg-white border border-wood-200 hover:bg-wood-100 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={confirmLoading}
              className={cn(
                'px-5 py-2 rounded-lg text-sm font-medium text-white bg-forest-600 hover:bg-forest-700 transition-colors shadow-sm shadow-forest-600/30',
                confirmLoading && 'opacity-70 cursor-not-allowed'
              )}
            >
              {confirmLoading ? '处理中...' : confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
