import { cn } from '@/lib/utils';

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
}

export default function PageShell({ children, className }: PageShellProps) {
  return (
    <div
      className={cn(
        'min-h-full p-6 animate-fade-in',
        className
      )}
    >
      <div className="animate-slide-up">{children}</div>
    </div>
  );
}
