import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface DataItem {
  name: string;
  采伐量: number;
  销售量: number;
}

interface AreaTrendChartProps {
  data?: DataItem[];
  height?: number;
  className?: string;
}

const defaultData: DataItem[] = [
  { name: '1月', 采伐量: 280, 销售量: 250 },
  { name: '2月', 采伐量: 220, 销售量: 200 },
  { name: '3月', 采伐量: 350, 销售量: 320 },
  { name: '4月', 采伐量: 380, 销售量: 360 },
  { name: '5月', 采伐量: 420, 销售量: 400 },
  { name: '6月', 采伐量: 480, 销售量: 450 },
  { name: '7月', 采伐量: 520, 销售量: 490 },
  { name: '8月', 采伐量: 560, 销售量: 530 },
];

export default function AreaTrendChart({
  data = defaultData,
  height = 280,
  className,
}: AreaTrendChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorHarvest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1A5D1A" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#1A5D1A" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#5D4037" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#5D4037" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD4" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: '#5D4037' }}
            axisLine={{ stroke: '#D1BCA9' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#5D4037' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #E8DDD4',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(93, 64, 55, 0.1)',
            }}
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          />
          <Area
            type="monotone"
            dataKey="采伐量"
            stroke="#1A5D1A"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorHarvest)"
          />
          <Area
            type="monotone"
            dataKey="销售量"
            stroke="#5D4037"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorSales)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
