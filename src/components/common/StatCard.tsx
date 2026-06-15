import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type ColorTheme = 'forest' | 'wood' | 'osmanthus' | 'blue';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  trend?: number;
  color?: ColorTheme;
  className?: string;
}

const colorGradients: Record<ColorTheme, { bg: string; icon: string; text: string }> = {
  forest: {
    bg: 'bg-gradient-to-br from-forest-500 to-forest-700',
    icon: 'bg-white/20 text-white',
    text: 'text-white',
  },
  wood: {
    bg: 'bg-gradient-to-br from-wood-400 to-wood-600',
    icon: 'bg-white/20 text-white',
    text: 'text-white',
  },
  osmanthus: {
    bg: 'bg-gradient-to-br from-osmanthus-400 to-osmanthus-600',
    icon: 'bg-white/25 text-wood-800',
    text: 'text-wood-800',
  },
  blue: {
    bg: 'bg-gradient-to-br from-blue-500 to-blue-700',
    icon: 'bg-white/20 text-white',
    text: 'text-white',
  },
};

export default function StatCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  color = 'forest',
  className,
}: StatCardProps) {
  const theme = colorGradients[color];
  const isPositive = trend && trend > 0;

  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden',
        theme.bg,
        className
      )}
    >
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -right-16 -bottom-16 w-40 h-40 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between mb-4">
        <div>
          <p className={cn('text-sm font-medium opacity-90', theme.text)}>{title}</p>
        </div>
        <div
          className={cn(
            'w-11 h-11 rounded-xl flex items-center justify-center backdrop-blur-sm',
            theme.icon
          )}
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>

      <div className="relative mb-3">
        <div className="flex items-baseline gap-1">
          <span className={cn('text-3xl font-bold tracking-tight', theme.text)}>
            {value}
          </span>
          {unit && (
            <span className={cn('text-sm font-medium opacity-80', theme.text)}>
              {unit}
            </span>
          )}
        </div>
      </div>

      {trend !== undefined && (
        <div className="relative flex items-center gap-1">
          {isPositive ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
          )}
          <span className={cn('text-sm font-semibold', theme.text)}>
            {isPositive ? '+' : ''}
            {trend}%
          </span>
          <span className={cn('text-xs opacity-75', theme.text)}>较上月</span>
        </div>
      )}
    </div>
  );
}
