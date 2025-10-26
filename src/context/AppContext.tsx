'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import usePersistentState from '@/hooks/use-persistent-state';
import { INITIAL_CATEGORIES, INITIAL_DISHES } from '@/lib/data';
import type { MenuCategory, Dish, Order, OrderStatus, OrderItem } from '@/lib/types';

interface AppContextType {
  categories: MenuCategory[];
  dishes: Dish[];
  orders: Order[];
  addCategory: (name: string) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  addDish: (name: string, categoryId: string) => void;
  updateDish: (id: string, name: string, categoryId: string) => void;
  deleteDish: (id: string) => void;
  addOrder: (tableNo: string, items: OrderItem[]) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = usePersistentState<MenuCategory[]>('kot-manager-categories', INITIAL_CATEGORIES);
  const [dishes, setDishes] = usePersistentState<Dish[]>('kot-manager-dishes', INITIAL_DISHES);
  const [orders, setOrders] = usePersistentState<Order[]>('kot-manager-orders', []);

  const addCategory = (name: string) => {
    const newCategory: MenuCategory = { id: crypto.randomUUID(), name };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, name: string) => {
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, name } : c)));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setDishes(prev => prev.filter(d => d.categoryId !== id));
  };

  const addDish = (name: string, categoryId: string) => {
    const newDish: Dish = { id: crypto.randomUUID(), name, categoryId };
    setDishes(prev => [...prev, newDish]);
  };

  const updateDish = (id: string, name: string, categoryId: string) => {
    setDishes(prev => prev.map(d => (d.id === id ? { ...d, name, categoryId } : d)));
  };

  const deleteDish = (id: string) => {
    setDishes(prev => prev.filter(d => d.id !== id));
  };
  
  const addOrder = (tableNo: string, items: OrderItem[]): Order => {
    const lastOrderNo = orders.reduce((max, o) => Math.max(max, o.orderNo), 0);
    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNo: lastOrderNo + 1,
      tableNo,
      items,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders(prev =>
      prev.map(o => (o.id === id ? { ...o, status } : o))
    );
  };

  const deleteOrder = (id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  const value = {
    categories,
    dishes,
    orders,
    addCategory,
    updateCategory,
    deleteCategory,
    addDish,
    updateDish,
    deleteDish,
    addOrder,
    updateOrderStatus,
    deleteOrder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
