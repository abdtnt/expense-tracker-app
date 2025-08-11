// src/components/ExpenseChart.tsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PieData } from '../types';
import styles from '../App.module.css';

// --- User-Specific Constants ---
const CATEGORY_COLORS: { [key: string]: string } = {
  "C Card": "#3B82F6", "Dada": "#8B5CF6", "Didi": "#EC4899", "EMI": "#F59E0B",
  "Home": "#10B981", "Son": "#EF4444", "Wife": "#14B8A6", "Personal": "#6366F1",
  "SIP": "#D946EF", "Miscellaneous": "#6B7280",
};
// --- Helper Functions ---
const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.7; // bring label closer to edge
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.05) return null;
  return (
    <text x={x} y={y} fill="#333" fontSize={13} textAnchor="middle" dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: { name: string } }[];
}
const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.customTooltip}>
        <span className={styles.tooltipLabel}>{payload[0].payload.name}</span>
        ₹{payload[0].value.toFixed(2)}
      </div>
    );
  }
  return null;
};

interface ExpenseChartProps {
  pieData: PieData[];
  onView: (filter?: string | null) => void;
}

const ExpenseChart: React.FC<ExpenseChartProps> = ({ pieData, onView }) => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie
        data={pieData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        innerRadius={60}     // smaller inner (previously ~75)
        outerRadius={120}    // larger outer (previously ~90-100)
        label={renderCustomizedLabel}
        labelLine={false}
        paddingAngle={1}
        isAnimationActive={true}
        animationDuration={800}
        onClick={d => onView(d.name)}
      >
        {pieData.map((entry, idx) => (
          <Cell
            key={`cell-${idx}`}
            fill={CATEGORY_COLORS[entry.name] || '#ccc'}
            className={styles.pieCell}
          />
        ))}
      </Pie>
      {/* FIX 2: Adjust legend position and style to prevent overlap */}
      <Legend 
        verticalAlign="bottom" 
        iconType="circle"
        wrapperStyle={{ 
            fontSize: '12px'      // Reduces legend font size
        }}
      />
      <Tooltip content={<CustomTooltip />} />
    </PieChart>
  </ResponsiveContainer>
);

export default ExpenseChart;
