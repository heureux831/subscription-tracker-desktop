import { invoke } from '@tauri-apps/api/core';
import { Chart, ChartConfiguration } from 'chart.js/auto';
import type { Subscription, CategoryStats, ApiResponse, BillingCycle } from './types';

// 全局变量类型声明
declare global {
  interface Window {
    openAddModal: () => void;
    editSubscription: (id: number) => void;
    deleteSubscription: (id: number) => Promise<void>;
    searchSubscriptions: () => void;
    filterByCategory: (category: string) => void;
  }
}

// 应用状态
let subscriptions: Subscription[] = [];
let chart: Chart | null = null;

// 应用初始化
document.addEventListener('DOMContentLoaded', () => {
  loadSubscriptions();
  loadStatistics();
  loadCategoryStats();

  // 初始化表单和模态框事件
  setupFormHandler();
  setupModalCloseHandler();

  // 全局函数挂载到 window 对象（用于 HTML 中的 onclick 事件）
  window.openAddModal = openAddModal;
  window.editSubscription = editSubscription;
  window.deleteSubscription = deleteSubscription;
  window.searchSubscriptions = searchSubscriptions;
  window.filterByCategory = filterByCategory;
});

// 加载所有订阅
async function loadSubscriptions(): Promise<void> {
  try {
    const result = await invoke<ApiResponse<Subscription[]>>('get_all_subscriptions');
    if (result.success) {
      subscriptions = result.data || [];
      renderSubscriptions(subscriptions);
    }
  } catch (error) {
    console.error('Error loading subscriptions:', error);
  }
}

// 加载统计信息
async function loadStatistics(): Promise<void> {
  try {
    const [monthlyResult, yearlyResult] = await Promise.all([
      invoke<ApiResponse<number>>('get_monthly_cost'),
      invoke<ApiResponse<number>>('get_yearly_cost')
    ]);

    const monthlyElement = document.getElementById('monthlyCost') as HTMLElement;
    const yearlyElement = document.getElementById('yearlyCost') as HTMLElement;
    const countElement = document.getElementById('subscriptionCount') as HTMLElement;

    if (monthlyElement) {
      monthlyElement.textContent = `¥${(monthlyResult.data || 0).toFixed(2)}`;
    }
    if (yearlyElement) {
      yearlyElement.textContent = `¥${(yearlyResult.data || 0).toFixed(2)}`;
    }
    if (countElement) {
      countElement.textContent = subscriptions.length.toString();
    }
  } catch (error) {
    console.error('Error loading statistics:', error);
  }
}

// 加载分类统计
async function loadCategoryStats(): Promise<void> {
  try {
    const result = await invoke<ApiResponse<CategoryStats[]>>('get_by_category');
    if (result.success) {
      const data = result.data || [];
      renderCategoryStats(data);
      renderCategoryChart(data);
    }
  } catch (error) {
    console.error('Error loading category stats:', error);
  }
}

// 渲染订阅列表
function renderSubscriptions(list: Subscription[]): void {
  const container = document.getElementById('subscriptionList');

  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <p>暂无订阅记录</p>
        <p>点击"添加订阅"开始记录您的订阅服务</p>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(sub => `
    <div class="subscription-item" onclick="editSubscription(${sub.id})">
      <div class="subscription-info">
        <div class="subscription-name">${escapeHtml(sub.name)}</div>
        <div class="subscription-details">
          ${escapeHtml(sub.category)} • ${getBillingCycleLabel(sub.billing_cycle)} • 开始于 ${sub.start_date}
        </div>
        ${sub.description ? `<div class="subscription-details">${escapeHtml(sub.description)}</div>` : ''}
      </div>
      <div class="subscription-price">¥${sub.price.toFixed(2)}</div>
    </div>
  `).join('');
}

// 获取计费周期标签
function getBillingCycleLabel(cycle: BillingCycle): string {
  const labels = {
    monthly: '月付',
    yearly: '年付',
    weekly: '周付'
  };
  return labels[cycle];
}

// 渲染分类统计
function renderCategoryStats(categories: CategoryStats[]): void {
  const container = document.getElementById('categoryList');

  if (!container) return;

  if (categories.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center;">暂无数据</p>';
    return;
  }

  container.innerHTML = categories.map(cat => `
    <div class="category-item" onclick="filterByCategory('${escapeHtml(cat.category)}')">
      <div class="category-name">${escapeHtml(cat.category)}</div>
      <div class="category-stats">
        ${cat.count} 个订阅 • 月费用 ¥${cat.monthly_cost.toFixed(2)}
      </div>
    </div>
  `).join('');
}

// 渲染分类图表
function renderCategoryChart(categories: CategoryStats[]): void {
  const canvas = document.getElementById('categoryChart') as HTMLCanvasElement | null;

  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (chart) {
    chart.destroy();
  }

  if (categories.length === 0) {
    return;
  }

  const colors = [
    'rgba(102, 126, 234, 0.8)',
    'rgba(118, 75, 162, 0.8)',
    'rgba(237, 100, 166, 0.8)',
    'rgba(255, 154, 158, 0.8)',
    'rgba(250, 208, 196, 0.8)',
    'rgba(168, 237, 234, 0.8)',
    'rgba(144, 238, 144, 0.8)',
  ];

  const config: ChartConfiguration = {
    type: 'doughnut',
    data: {
      labels: categories.map(cat => cat.category),
      datasets: [{
        data: categories.map(cat => cat.monthly_cost),
        backgroundColor: colors.slice(0, categories.length),
        borderWidth: 2,
        borderColor: '#fff'
      }]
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
              const label = context.label || '';
              const value = context.parsed || 0;
              return `${label}: ¥${value.toFixed(2)}`;
            }
          }
        }
      }
    }
  };

  chart = new Chart(ctx, config);
}

// 打开添加订阅模态框
function openAddModal(): void {
  const modalTitle = document.getElementById('modalTitle');
  const form = document.getElementById('subscriptionForm') as HTMLFormElement | null;
  const subscriptionId = document.getElementById('subscriptionId') as HTMLInputElement | null;
  const startDate = document.getElementById('startDate') as HTMLInputElement | null;
  const modal = document.getElementById('subscriptionModal');

  if (modalTitle) modalTitle.textContent = '添加订阅';
  if (form) form.reset();
  if (subscriptionId) subscriptionId.value = '';
  if (modal) modal.classList.add('active');

  // 设置默认日期为今天
  if (startDate) {
    const today = new Date().toISOString().split('T')[0];
    startDate.value = today;
  }
}

// 编辑订阅
function editSubscription(id: number): void {
  const subscription = subscriptions.find(s => s.id === id);
  if (!subscription) return;

  const modalTitle = document.getElementById('modalTitle');
  const subscriptionId = document.getElementById('subscriptionId') as HTMLInputElement | null;
  const name = document.getElementById('name') as HTMLInputElement | null;
  const price = document.getElementById('price') as HTMLInputElement | null;
  const billingCycle = document.getElementById('billingCycle') as HTMLSelectElement | null;
  const category = document.getElementById('category') as HTMLInputElement | null;
  const startDate = document.getElementById('startDate') as HTMLInputElement | null;
  const endDate = document.getElementById('endDate') as HTMLInputElement | null;
  const description = document.getElementById('description') as HTMLTextAreaElement | null;
  const modal = document.getElementById('subscriptionModal');

  if (modalTitle) modalTitle.textContent = '编辑订阅';
  if (subscriptionId) subscriptionId.value = subscription.id?.toString() || '';
  if (name) name.value = subscription.name;
  if (price) price.value = subscription.price.toString();
  if (billingCycle) billingCycle.value = subscription.billing_cycle;
  if (category) category.value = subscription.category;
  if (startDate) startDate.value = subscription.start_date;
  if (endDate) endDate.value = subscription.end_date || '';
  if (description) description.value = subscription.description || '';
  if (modal) modal.classList.add('active');
}

// 关闭模态框
function closeModal(): void {
  const modal = document.getElementById('subscriptionModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

// 表单提交处理
function setupFormHandler(): void {
  const form = document.getElementById('subscriptionForm');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const idInput = document.getElementById('subscriptionId') as HTMLInputElement | null;
    const nameInput = document.getElementById('name') as HTMLInputElement | null;
    const priceInput = document.getElementById('price') as HTMLInputElement | null;
    const billingCycleSelect = document.getElementById('billingCycle') as HTMLSelectElement | null;
    const categoryInput = document.getElementById('category') as HTMLInputElement | null;
    const startDateInput = document.getElementById('startDate') as HTMLInputElement | null;
    const endDateInput = document.getElementById('endDate') as HTMLInputElement | null;
    const descriptionInput = document.getElementById('description') as HTMLTextAreaElement | null;

    if (!idInput || !nameInput || !priceInput || !billingCycleSelect ||
        !categoryInput || !startDateInput) {
      console.error('Required form elements not found');
      return;
    }

    const id = idInput.value;
    const subscription: Subscription = {
      name: nameInput.value.trim(),
      price: parseFloat(priceInput.value),
      billing_cycle: billingCycleSelect.value as BillingCycle,
      category: categoryInput.value.trim(),
      start_date: startDateInput.value,
      end_date: endDateInput?.value || null,
      description: descriptionInput?.value || null,
    };

    // 验证数据
    if (!subscription.name || isNaN(subscription.price) ||
        !subscription.category || !subscription.start_date) {
      alert('请填写所有必填字段');
      return;
    }

    try {
      if (id) {
        // 更新订阅
        const result = await invoke<ApiResponse<Subscription>>('update_subscription', {
          id: parseInt(id, 10),
          subscription
        });
        if (!result.success) {
          alert('更新失败: ' + result.error);
          return;
        }
      } else {
        // 添加订阅
        const result = await invoke<ApiResponse<Subscription>>('add_subscription', { subscription });
        if (!result.success) {
          alert('添加失败: ' + result.error);
          return;
        }
      }

      closeModal();
      await loadSubscriptions();
      await loadStatistics();
      await loadCategoryStats();
    } catch (error) {
      console.error('Error saving subscription:', error);
      alert('操作失败，请重试');
    }
  });
}

// 删除订阅
async function deleteSubscription(id: number): Promise<void> {
  if (!confirm('确定要删除这个订阅吗？')) return;

  try {
    const result = await invoke<ApiResponse<boolean>>('delete_subscription', { id });
    if (result.success) {
      await loadSubscriptions();
      await loadStatistics();
      await loadCategoryStats();
    } else {
      alert('删除失败: ' + result.error);
    }
  } catch (error) {
    console.error('Error deleting subscription:', error);
    alert('删除失败，请重试');
  }
}

// 搜索订阅
async function searchSubscriptions(): Promise<void> {
  const searchInput = document.getElementById('searchInput') as HTMLInputElement | null;

  if (!searchInput) return;

  const keyword = searchInput.value.trim();

  if (!keyword) {
    renderSubscriptions(subscriptions);
    return;
  }

  try {
    const result = await invoke<ApiResponse<Subscription[]>>('search_subscriptions', { keyword });
    if (result.success) {
      renderSubscriptions(result.data || []);
    }
  } catch (error) {
    console.error('Error searching subscriptions:', error);
  }
}

// 按分类筛选
function filterByCategory(category: string): void {
  const filtered = subscriptions.filter(s => s.category === category);
  renderSubscriptions(filtered);
}

// HTML 转义
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 设置模态框点击外部关闭
function setupModalCloseHandler(): void {
  const modal = document.getElementById('subscriptionModal');

  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  });
}
