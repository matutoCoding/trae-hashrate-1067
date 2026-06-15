import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface DataItem {
  name: string;
  本月: number;
  上月: number;
}

interface BarCompareChartProps {
  data?: DataItem[];
  height?: number;
  className?: string;
}

const defaultData: DataItem[] = [
  { name: '1月', 本月: 420, 上月: 380 },
  { name: '2月', 本月: 388, 上月: 350 },
  { name: '3月', 本月: 510, 上月: 420 },
  { name: '4月', 本月: 466, 上月: 480 },
  { name: '5月', 本月: 590, 上月: 510 },
  { name: '6月', 本月: 632, 上月: 550 },
];

export default function BarCompareChart({
  data = defaultData,
  height = 280,
  className,
}: BarCompareChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
            cursor={{ fill: 'rgba(26, 93, 26, 0.05)' }}
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          />
          <Bar
            dataKey="本月"
            fill="#1A5D1A"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
          <Bar
            dataKey="上月"
            fill="#A37656"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
