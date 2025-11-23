import { useState, useEffect } from 'react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import type { Subscription, BillingCycle, ApiResponse } from '../types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'
import { Textarea } from './ui/textarea'

interface SubscriptionFormProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  subscription?: Subscription | null
}

export function SubscriptionForm({
  isOpen,
  onClose,
  onSuccess,
  subscription,
}: SubscriptionFormProps) {
  const [formData, setFormData] = useState<Subscription>({
    name: '',
    price: 0,
    billing_cycle: 'monthly',
    category: '',
    start_date: '',
    end_date: null,
    description: null,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (subscription) {
      setFormData({
        ...subscription,
        id: subscription.id,
      })
    } else {
      const today = new Date().toISOString().split('T')[0]
      setFormData({
        name: '',
        price: 0,
        billing_cycle: 'monthly',
        category: '',
        start_date: today,
        end_date: null,
        description: null,
      })
    }
  }, [subscription, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('=== Form submission started ===')

    setIsSubmitting(true)

    try {
      console.log('Form data submitted:', formData)

      // 更完善的表单验证
      if (!formData.name?.trim()) {
        console.log('Validation failed: empty name')
        alert('请输入服务名称')
        return
      }

      if (!formData.category?.trim()) {
        console.log('Validation failed: empty category')
        alert('请输入分类')
        return
      }

      if (!formData.start_date?.trim()) {
        console.log('Validation failed: empty start date')
        alert('请选择开始日期')
        return
      }

      if (formData.price <= 0) {
        console.log('Validation failed: invalid price', formData.price)
        alert('请输入有效的价格')
        return
      }

      console.log('Form validation passed, checking Tauri environment...')

      // 检查是否在Tauri环境中 - 放在验证后面
      const inTauri = await isTauri()
      console.log('Is running in Tauri:', inTauri)

      if (!inTauri) {
        console.warn('Not running in Tauri environment, simulating save...')
        // 在开发模式下模拟成功
        setTimeout(() => {
          console.log('Simulating save success')
          onSuccess()
          onClose()
        }, 500)
        return
      }

      // 准备提交的数据 - 确保数据类型正确
      const submitData = {
        name: formData.name.trim(),
        price: parseFloat(formData.price.toString()),
        billing_cycle: formData.billing_cycle,
        category: formData.category.trim(),
        start_date: formData.start_date,
        end_date: formData.end_date?.trim() || null,
        description: formData.description?.trim() || null,
      }

      console.log('Prepared submit data:', submitData)

      if (subscription?.id) {
        console.log('Updating subscription with ID:', subscription.id)
        try {
          const result = await invoke<ApiResponse<Subscription>>('update_subscription', {
            id: subscription.id,
            subscription: submitData,
          })
          console.log('Update result:', result)

          if (!result.success) {
            console.error('Update failed:', result.error)
            throw new Error(result.error || '更新失败')
          }
          console.log('Update successful!')
        } catch (invokeError) {
          console.error('Invoke error during update:', invokeError)
          throw invokeError
        }
      } else {
        console.log('Adding new subscription')
        try {
          const result = await invoke<ApiResponse<Subscription>>('add_subscription', {
            subscription: submitData,
          })
          console.log('Add result:', result)

          if (!result.success) {
            console.error('Add failed:', result.error)
            throw new Error(result.error || '添加失败')
          }
          console.log('Add successful!')
        } catch (invokeError) {
          console.error('Invoke error during add:', invokeError)
          throw invokeError
        }
      }

      console.log('Save operation completed, calling onSuccess and onClose')
      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error saving subscription:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      console.error('Error message to show:', errorMessage)
      alert(`保存失败: ${errorMessage}`)
    } finally {
      console.log('Finally block: setting isSubmitting to false')
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (
    field: keyof Subscription,
    value: string | number | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px] bg-white/95 backdrop-blur-xl border-0 shadow-2xl shadow-purple-500/20">
        <DialogHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {subscription ? '编辑订阅' : '添加订阅'}
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {subscription ? '修改订阅服务信息' : '添加新的订阅服务'}
              </p>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700">
                服务名称 *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all"
                placeholder="输入服务名称"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-sm font-semibold text-gray-700">
                价格 *
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 text-sm">¥</span>
                </div>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    handleInputChange('price', parseFloat(e.target.value) || 0)
                  }
                  className="pl-7 h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="billingCycle" className="text-sm font-semibold text-gray-700">
                计费周期 *
              </Label>
              <Select
                value={formData.billing_cycle}
                onValueChange={(value) =>
                  handleInputChange('billing_cycle', value as BillingCycle)
                }
              >
                <SelectTrigger className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all">
                  <SelectValue placeholder="选择计费周期" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">📅 月付</SelectItem>
                  <SelectItem value="yearly">📆 年付</SelectItem>
                  <SelectItem value="weekly">📊 周付</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-semibold text-gray-700">
                分类 *
              </Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all"
                placeholder="如：娱乐、办公"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-sm font-semibold text-gray-700">
                开始日期 *
              </Label>
              <Input
                id="startDate"
                type="date"
                value={formData.start_date}
                onChange={(e) => handleInputChange('start_date', e.target.value)}
                className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-sm font-semibold text-gray-700">
                结束日期（可选）
              </Label>
              <Input
                id="endDate"
                type="date"
                value={formData.end_date || ''}
                onChange={(e) =>
                  handleInputChange('end_date', e.target.value || null)
                }
                className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold text-gray-700">
              描述（可选）
            </Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) =>
                handleInputChange('description', e.target.value || null)
              }
              className="bg-gray-50/80 border-gray-200 focus:bg-white transition-all resize-none"
              rows={3}
              placeholder="添加一些备注信息..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 px-6 hover:bg-gray-50"
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-6 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/40 transition-all duration-200"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  保存中...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  保存
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
