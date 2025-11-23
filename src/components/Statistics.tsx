import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatisticsProps {
  monthlyCost: number
  yearlyCost: number
  subscriptionCount: number
}

export function Statistics({
  monthlyCost,
  yearlyCost,
  subscriptionCount,
}: StatisticsProps) {
  const stats = [
    {
      label: '月总费用',
      value: `¥${monthlyCost.toFixed(2)}`,
      icon: '💰',
      gradient: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/30',
      description: '每月支出',
    },
    {
      label: '年总费用',
      value: `¥${yearlyCost.toFixed(2)}`,
      icon: '📈',
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/30',
      description: '年度总支出',
    },
    {
      label: '订阅数量',
      value: subscriptionCount.toString(),
      icon: '🎯',
      gradient: 'from-pink-500 to-rose-600',
      shadow: 'shadow-pink-500/30',
      description: '活跃订阅',
    },
  ]

  return (
    <div className="flex gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className={`bg-gradient-to-br ${stat.gradient} text-white border-0 overflow-hidden group hover:scale-105 transition-all duration-200 cursor-default ${stat.shadow} hover:${stat.shadow.replace('/30', '/50')}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white/90 flex items-center justify-between">
              <span>{stat.label}</span>
              <div className="text-xl group-hover:scale-110 transition-transform duration-200">
                {stat.icon}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold tracking-tight text-white mb-1">
              {stat.value}
            </div>
            <div className="text-xs text-white/80">
              {stat.description}
            </div>
            <div className="h-1 w-full bg-white/20 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-white rounded-full animate-pulse"></div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
