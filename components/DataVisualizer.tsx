import React, { useState } from 'react';
import { VisualizationData } from '../types';
import { Bar, Line, Pie, Doughnut, Radar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, RadialLinearScale } from 'chart.js';
import { BarChart3, LineChart, PieChart, Circle, Activity } from 'lucide-react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

interface DataVisualizerProps {
  data: VisualizationData;
}

const DataVisualizer: React.FC<DataVisualizerProps> = ({ data }) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'doughnut'>('bar');

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: data.dataLabel,
        data: data.data,
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)', // Blue
          'rgba(168, 85, 247, 0.7)', // Purple
          'rgba(236, 72, 153, 0.7)', // Pink
          'rgba(34, 197, 94, 0.7)',  // Green
          'rgba(234, 179, 8, 0.7)',  // Yellow
          'rgba(249, 115, 22, 0.7)', // Orange
        ],
        borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(168, 85, 247, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(34, 197, 94, 1)',
            'rgba(234, 179, 8, 1)',
            'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 1,
        tension: 0.3, // Curve for line charts
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
            color: '#e2e8f0'
        }
      },
      title: {
        display: true,
        text: data.title,
        color: '#e2e8f0',
        font: {
            size: 16
        }
      },
    },
    scales: (chartType === 'bar' || chartType === 'line') ? {
        x: {
            ticks: { color: '#94a3b8' },
            grid: { color: '#334155' }
        },
        y: {
            ticks: { color: '#94a3b8' },
            grid: { color: '#334155' }
        }
    } : undefined
  };

  const renderChart = () => {
    switch (chartType) {
      case 'bar': return <Bar data={chartData} options={options} />;
      case 'line': return <Line data={chartData} options={options} />;
      case 'pie': return <Pie data={chartData} options={options} />;
      case 'doughnut': return <Doughnut data={chartData} options={options} />;
      default: return <Bar data={chartData} options={options} />;
    }
  };

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden mb-6">
      <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <Activity size={18} className="text-pink-400" />
          Wizualizacja Danych
        </h3>
        
        <div className="flex bg-slate-900 rounded-md p-1 border border-slate-700">
            <button 
                onClick={() => setChartType('bar')}
                className={`p-1.5 rounded transition-colors ${chartType === 'bar' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Wykres Słupkowy"
            >
                <BarChart3 size={16} />
            </button>
            <button 
                onClick={() => setChartType('line')}
                className={`p-1.5 rounded transition-colors ${chartType === 'line' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Wykres Liniowy"
            >
                <LineChart size={16} />
            </button>
            <button 
                onClick={() => setChartType('pie')}
                className={`p-1.5 rounded transition-colors ${chartType === 'pie' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Wykres Kołowy"
            >
                <PieChart size={16} />
            </button>
            <button 
                onClick={() => setChartType('doughnut')}
                className={`p-1.5 rounded transition-colors ${chartType === 'doughnut' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Wykres Pierścieniowy"
            >
                <Circle size={16} />
            </button>
        </div>
      </div>
      
      <div className="p-4 h-64 w-full">
        {renderChart()}
      </div>
    </div>
  );
};

export default DataVisualizer;