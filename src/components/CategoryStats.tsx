import type { CategoryStats } from '../types'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

interface CategoryStatsProps {
  categories: CategoryStats[]
  onFilter: (category: string) => void
}

export function CategoryStatsComponent({
  categories,
  onFilter,
}: CategoryStatsProps) {
  if (categories.length === 0) {
    return (
      <Card className="bg-white/95 backdrop-blur-xl border border-white/20 shadow-xl shadow-purple-500/10 flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 flex-shrink-0">
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">分类统计</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">查看各分类的订阅情况</p>
          </div>
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-rose-500/30">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-muted-foreground text-sm">暂无分类数据</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white/95 backdrop-blur-xl border border-white/20 shadow-xl shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300 flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 flex-shrink-0">
        <div>
          <CardTitle className="text-lg font-bold text-gray-900">分类统计</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            共 {categories.length} 个分类
          </p>
        </div>
        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-rose-500/30">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
        </div>
      </CardHeader>
      <CardContent className="overflow-y-auto flex-1 min-h-0 p-2">
        <div className="space-y-1.5">
          {categories.map((category, index) => (
            <div
              key={category.category}
              className="group cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-all duration-200 hover:-translate-y-0.5 bg-white/70 rounded-md p-2 border border-gray-200 flex-shrink-0"
              onClick={() => onFilter(category.category)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-br flex-shrink-0 ${
                    index % 4 === 0 ? 'from-indigo-500 to-purple-600' :
                    index % 4 === 1 ? 'from-pink-500 to-rose-600' :
                    index % 4 === 2 ? 'from-amber-500 to-orange-600' :
                    'from-emerald-500 to-teal-600'
                  } shadow-sm`}></div>
                  <div className="font-medium text-xs text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                    {category.category}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-bold text-gray-900">
                    ¥{category.monthly_cost.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {category.count}
                  </div>
                </div>
              </div>
              <div className="mt-1 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${
                    index % 4 === 0 ? 'from-indigo-500 to-purple-600' :
                    index % 4 === 1 ? 'from-pink-500 to-rose-600' :
                    index % 4 === 2 ? 'from-amber-500 to-orange-600' :
                    'from-emerald-500 to-teal-600'
                  } transition-all duration-500`}
                  style={{
                    width: `${Math.min((category.monthly_cost / Math.max(...categories.map(c => c.monthly_cost))) * 100, 100)}%`
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}