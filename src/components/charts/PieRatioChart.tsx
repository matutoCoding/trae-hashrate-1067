import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

interface DataItem {
  name: string;
  value: number;
}

interface PieRatioChartProps {
  data?: DataItem[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  className?: string;
}

const COLORS = ['#1A5D1A', '#5D4037', '#FFB300', '#4CAF50', '#A37656', '#62BA62'];

const defaultData: DataItem[] = [
  { name: '杉木', value: 420 },
  { name: '松木', value: 310 },
  { name: '楠木', value: 180 },
  { name: '樟木', value: 150 },
  { name: '柏树', value: 90 },
];

export default function PieRatioChart({
  data = defaultData,
  height = 280,
  innerRadius = 55,
  outerRadius = 90,
  className,
}: PieRatioChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            dataKey="value"
            stroke="#fff"
            strokeWidth={2}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #E8DDD4',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(93, 64, 55, 0.1)',
            }}
            formatter={(value: number) => [`${value} m³`, '蓄积量']}
          />
          <Legend
            iconType="circle"
            layout="vertical"
            verticalAlign="middle"
            align="right"
            wrapperStyle={{ fontSize: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
