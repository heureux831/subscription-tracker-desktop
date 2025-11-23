import { useState, useEffect } from 'react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import type { Subscription, CategoryStats, ApiResponse } from './types'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { SubscriptionForm } from './components/SubscriptionForm'
import { Statistics } from './components/Statistics'
import { SubscriptionList } from './components/SubscriptionList'
import { CategoryChart } from './components/CategoryChart'
import { CategoryStatsComponent } from './components/CategoryStats'

function App() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>([])
  const [categories, setCategories] = useState<CategoryStats[]>([])
  const [monthlyCost, setMonthlyCost] = useState(0)
  const [yearlyCost, setYearlyCost] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const init = async () => {
      const inTauri = await isTauri()
      if (inTauri) {
        loadSubscriptions()
        loadStatistics()
        loadCategoryStats()
      } else {
        console.warn('Not running in Tauri, skipping data loading')
      }
    }
    init()
  }, [])

  useEffect(() => {
    handleSearch(searchQuery)
  }, [searchQuery, subscriptions])

  const loadSubscriptions = async () => {
    try {
      const result = await invoke<ApiResponse<Subscription[]>>('get_all_subscriptions')
      if (result.success) {
        const subs = result.data || []
        setSubscriptions(subs)
        setFilteredSubscriptions(subs)
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    }
  }

  const loadStatistics = async () => {
    try {
      const [monthlyResult, yearlyResult] = await Promise.all([
        invoke<ApiResponse<number>>('get_monthly_cost'),
        invoke<ApiResponse<number>>('get_yearly_cost')
      ])

      setMonthlyCost(monthlyResult.data || 0)
      setYearlyCost(yearlyResult.data || 0)
    } catch (error) {
      console.error('Error loading statistics:', error)
    }
  }

  const loadCategoryStats = async () => {
    try {
      const result = await invoke<ApiResponse<CategoryStats[]>>('get_by_category')
      if (result.success) {
        setCategories(result.data || [])
      }
    } catch (error) {
      console.error('Error loading category stats:', error)
    }
  }

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setFilteredSubscriptions(subscriptions)
      return
    }

    try {
      const result = await invoke<ApiResponse<Subscription[]>>('search_subscriptions', {
        keyword: query,
      })
      if (result.success) {
        setFilteredSubscriptions(result.data || [])
      }
    } catch (error) {
      console.error('Error searching subscriptions:', error)
    }
  }

  const handleEdit = (subscription: Subscription) => {
    setEditingSubscription(subscription)
    setIsFormOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const result = await invoke<ApiResponse<boolean>>('delete_subscription', { id })
      if (result.success) {
        await loadSubscriptions()
        await loadStatistics()
        await loadCategoryStats()
      } else {
        alert('删除失败: ' + result.error)
      }
    } catch (error) {
      console.error('Error deleting subscription:', error)
      alert('删除失败，请重试')
    }
  }

  const handleFormSuccess = async () => {
    await loadSubscriptions()
    await loadStatistics()
    await loadCategoryStats()
  }

  const handleAddNew = () => {
    setEditingSubscription(null)
    setIsFormOpen(true)
  }

  const handleFilterByCategory = (category: string) => {
    const filtered = subscriptions.filter((s) => s.category === category)
    setFilteredSubscriptions(filtered)
  }

  const clearFilter = () => {
    setSearchQuery('')
    setFilteredSubscriptions(subscriptions)
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 overflow-hidden">
      {/* 装饰性背景元素 */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <header className="relative bg-white/95 backdrop-blur-xl p-6 shadow-lg shadow-purple-500/10 border-b border-white/20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg shadow-purple-500/30">
            📊
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              订阅服务记录器
            </h1>
            <p className="text-xs text-muted-foreground">智能管理您的所有订阅</p>
          </div>
        </div>
        <Statistics
          monthlyCost={monthlyCost}
          yearlyCost={yearlyCost}
          subscriptionCount={subscriptions.length}
        />
      </header>

      <div className="relative flex-1 p-6 gap-6 overflow-hidden">
        <div className="h-full grid grid-cols-12 gap-6">
          {/* 左边：我的订阅列表 */}
          <div className="col-span-7 bg-white/95 backdrop-blur-xl rounded-2xl p-6 flex flex-col overflow-hidden shadow-xl shadow-purple-500/10 border border-white/20">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">我的订阅</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {subscriptions.length > 0 ? `共 ${subscriptions.length} 个订阅服务` : '开始添加您的第一个订阅'}
                </p>
              </div>
              <Button
                onClick={handleAddNew}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-purple-500/30 transition-all duration-200 hover:shadow-purple-500/40 hover:scale-105"
              >
                <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                添加订阅
              </Button>
            </div>
            <div className="relative mb-4 group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <Input
                type="text"
                placeholder="搜索订阅服务..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all duration-200 focus:shadow-md"
              />
            </div>
            {(searchQuery || filteredSubscriptions.length !== subscriptions.length) && (
              <div className="mb-5">
                <Button
                  variant="ghost"
                  onClick={clearFilter}
                  className="text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  清除筛选
                </Button>
              </div>
            )}
            <SubscriptionList
              subscriptions={filteredSubscriptions}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>

          {/* 右边：费用分布和分类统计 */}
          <div className="col-span-5 flex flex-col gap-4 h-full overflow-hidden">
            <div className="flex-shrink-0">
              <CategoryChart categories={categories} />
            </div>
            <div className="flex-1 min-h-0">
              <CategoryStatsComponent
                categories={categories}
                onFilter={handleFilterByCategory}
              />
            </div>
          </div>
        </div>
      </div>

      <SubscriptionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={handleFormSuccess}
        subscription={editingSubscription}
      />
    </div>
  )
}

export default App
