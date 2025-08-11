// src/components/AnalysisChart.tsx

import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- User-Specific Constants ---
const MONTH_COLORS = ["#EF4444", "#3B82F6", "#10B981"]; // Red, Blue, Green for the lines
const MONTH_ORDER_MAP: { [key: string]: number } = {
    "Jan": 1, "Feb": 2, "Mar": 3, "Apr": 4, "May": 5, "Jun": 6, 
    "Jul": 7, "Aug": 8, "Sep": 9, "Oct": 10, "Nov": 11, "Dec": 12
};

// --- Custom Tooltip Component ---
// FIX: Create a custom tooltip to manually sort items, avoiding the itemSorter prop error.
const CustomAnalysisTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        // Sort the payload items in reverse-chronological order (e.g., Jun, May, Apr)
        const sortedPayload = [...payload].sort((a, b) => {
            return MONTH_ORDER_MAP[b.dataKey as string] - MONTH_ORDER_MAP[a.dataKey as string];
        });

        return (
            <div style={{ background: 'rgba(255, 255, 255, 0.9)', border: '1px solid #ccc', padding: '10px', borderRadius: '5px' }}>
                <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
                <ul style={{ padding: 0, margin: '5px 0 0 0', listStyle: 'none' }}>
                    {sortedPayload.map((pld, index) => (
                        <li key={index} style={{ color: pld.color, margin: 0 }}>
                            {`${pld.name} : ${pld.value.toLocaleString()}`}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    return null;
};


// --- Main Chart Component ---
interface AnalysisChartProps {
    analysisData: any[];
    months: string[]; // e.g., ["May", "Jun", "Jul"]
}

const AnalysisChart: React.FC<AnalysisChartProps> = ({ analysisData, months }) => {
    const sortedMonths = useMemo(() => 
        [...months].sort((a, b) => MONTH_ORDER_MAP[a] - MONTH_ORDER_MAP[b]),
        [months]
    );

    if (!analysisData || analysisData.length === 0) {
        return <p style={{ textAlign: 'center', color: '#6B7280' }}>Not enough data to generate analysis.</p>;
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analysisData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={60} 
                    interval={0}
                    tick={{ fontSize: 12 }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                {/* FIX: Use the new custom tooltip component */}
                <Tooltip content={<CustomAnalysisTooltip />} />
                <Legend />
                {sortedMonths.map((month, index) => (
                    <Line
                        key={month}
                        type="monotone"
                        dataKey={month}
                        stroke={MONTH_COLORS[index % MONTH_COLORS.length]}
                        strokeWidth={2}
                        dot={{ r: 5 }}
                        activeDot={{ r: 8 }}
                        isAnimationActive={true}
                        animationDuration={800}
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default AnalysisChart;
