export type Dish = {
  id: string;
  name: string;
  categoryId: string;
  description?: string;
};

export type MenuCategory = {
  id: string;
  name: string;
};

export type OrderItem = {
  dishId: string;
  dishName: string;
  quantity: number;
};

export type OrderStatus = 'pending' | 'preparing' | 'completed';

export type Order = {
  id: string;
  orderNo: number;
  tableNo: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
};
