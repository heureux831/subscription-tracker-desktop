// 订阅服务相关类型定义

export type BillingCycle = 'monthly' | 'yearly' | 'weekly';

export interface Subscription {
  id?: number;
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  category: string;
  start_date: string;
  end_date?: string | null;
  description?: string | null;
  created_at?: string;
}

export interface CategoryStats {
  category: string;
  count: number;
  monthly_cost: number;
  subscriptions: Subscription[];
}

export interface Statistics {
  total_subscriptions: number;
  active_subscriptions: number;
  monthly_cost: number;
  yearly_cost: number;
  categories: CategoryStats[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ChartDataset {
  data: number[];
  backgroundColor: string[];
  borderWidth: number;
  borderColor: string;
}

export interface ChartConfig {
  type: 'doughnut' | 'bar' | 'pie';
  data: {
    labels: string[];
    datasets: ChartDataset[];
  };
  options: Record<string, unknown>;
}
