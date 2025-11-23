import { useEffect, useRef } from 'react'
import { Chart, ChartConfiguration } from 'chart.js/auto'
import type { CategoryStats } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

interface CategoryChartProps {
  categories: CategoryStats[]
}

export function CategoryChart({ categories }: CategoryChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    if (chartRef.current) {
      chartRef.current.destroy()
    }

    if (categories.length === 0) {
      return
    }

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const colors = [
      'rgba(102, 126, 234, 0.8)',
      'rgba(118, 75, 162, 0.8)',
      'rgba(237, 100, 166, 0.8)',
      'rgba(255, 154, 158, 0.8)',
      'rgba(250, 208, 196, 0.8)',
      'rgba(168, 237, 234, 0.8)',
      'rgba(144, 238, 144, 0.8)',
    ]

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: categories.map((cat) => cat.category),
        datasets: [
          {
            data: categories.map((cat) => cat.monthly_cost),
            backgroundColor: colors.slice(0, categories.length),
            borderWidth: 2,
            borderColor: '#fff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.label || ''
                const value = context.parsed || 0
                return `${label}: ¥${value.toFixed(2)}`
              },
            },
          },
        },
      },
    }

    chartRef.current = new Chart(ctx, config)

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
      }
    }
  }, [categories])

  return (
    <Card className="bg-white/95 backdrop-blur-xl border border-white/20 shadow-xl shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-lg font-bold text-gray-900">费用分布</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">按分类统计的月费用占比</p>
        </div>
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-purple-500/30">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="w-full h-48 flex items-center justify-center">
          <canvas ref={canvasRef} className="max-w-full max-h-full" />
        </div>
      </CardContent>
    </Card>
  )
}
