import type { Subscription, BillingCycle } from '../types'
import { Button } from './ui/button'
import { Card, CardContent, CardTitle } from './ui/card'
import { Badge } from './ui/badge'

interface SubscriptionListProps {
  subscriptions: Subscription[]
  onEdit: (subscription: Subscription) => void
  onDelete: (id: number) => Promise<void>
}

export function SubscriptionList({
  subscriptions,
  onEdit,
  onDelete,
}: SubscriptionListProps) {
  const getBillingCycleLabel = (cycle: BillingCycle): string => {
    const labels = {
      monthly: '月付',
      yearly: '年付',
      weekly: '周付',
    }
    return labels[cycle]
  }

  if (subscriptions.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md bg-gradient-to-br from-gray-50 to-gray-100 border-dashed border-2 border-gray-300">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="relative mb-6">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center shadow-inner">
                <svg
                  className="w-16 h-16 text-indigo-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full animate-bounce shadow-lg"></div>
              <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full animate-bounce delay-75 shadow-lg"></div>
            </div>
            <CardTitle className="text-xl font-bold text-gray-800 mb-2">暂无订阅记录</CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              点击上方"添加订阅"按钮，开始记录您的第一个订阅服务
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto space-y-2">
      {subscriptions.map((subscription) => (
        <Card
          key={subscription.id}
          className="group cursor-pointer transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5 hover:border-indigo-300"
          onClick={() => onEdit(subscription)}
        >
          <CardContent className="p-3">
            <div className="flex justify-between items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-semibold shadow-sm group-hover:scale-110 transition-transform duration-200 shadow-purple-500/30">
                    {subscription.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                      {subscription.name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Badge variant="secondary" className="text-xs px-1.5 py-0.5 bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 h-auto">
                        {subscription.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {getBillingCycleLabel(subscription.billing_cycle)}
                      </span>
                      {subscription.description && (
                        <>
                          <span className="text-xs text-gray-300">•</span>
                          <span className="text-xs text-muted-foreground truncate max-w-32">
                            {subscription.description}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-3">
                <div className="text-right">
                  <div className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    ¥{subscription.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {subscription.start_date}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 hover:bg-red-50 transition-all h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (subscription.id && confirm('确定要删除这个订阅吗？')) {
                      onDelete(subscription.id)
                    }
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
