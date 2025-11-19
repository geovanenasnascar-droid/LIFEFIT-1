import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface MacroChartProps {
  protein: number;
  carbs: number;
  fats: number;
}

const MacroChart: React.FC<MacroChartProps> = ({ protein, carbs, fats }) => {
  const data = [
    { name: 'Proteína', value: protein, color: '#10b981' }, // emerald-500
    { name: 'Carboidratos', value: carbs, color: '#3b82f6' }, // blue-500
    { name: 'Gorduras', value: fats, color: '#f59e0b' }, // amber-500
  ];

  return (
    <div className="h-64 w-full">
       <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MacroChart;