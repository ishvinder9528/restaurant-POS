'use client';

import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { collection, doc } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { MenuCategory, Dish, Order, OrderStatus, OrderItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AppContextType {
  categories: MenuCategory[];
  dishes: Dish[];
  orders: Order[];
  isCategoriesLoading: boolean;
  isDishesLoading: boolean;
  isOrdersLoading: boolean;
  addCategory: (name: string) => void;
  updateCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  addDish: (name: string, categoryId: string) => void;
  updateDish: (id: string, name: string, categoryId: string) => void;
  deleteDish: (id: string) => void;
  addOrder: (tableNo: string, items: Omit<OrderItem, 'id'>[]) => Order;
  updateOrder: (id: string, tableNo: string, items: Omit<OrderItem, 'id'>[]) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const categoriesCollection = useMemoFirebase(() => collection(firestore, 'menu_categories'), [firestore]);
  const dishesCollection = useMemoFirebase(() => collection(firestore, 'menu_items'), [firestore]);
  const ordersCollection = useMemoFirebase(() => collection(firestore, 'orders'), [firestore]);

  const { data: categories, isLoading: isCategoriesLoading } = useCollection<MenuCategory>(categoriesCollection);
  const { data: dishes, isLoading: isDishesLoading } = useCollection<Dish>(dishesCollection);
  const { data: ordersData, isLoading: isOrdersLoading } = useCollection<Order>(ordersCollection);

  const orders = useMemo(() => {
    if (!ordersData) return [];
    return ordersData.sort((a, b) => b.orderNo - a.orderNo);
  }, [ordersData]);


  const addCategory = (name: string) => {
    addDocumentNonBlocking(categoriesCollection, { name });
  };

  const updateCategory = (id: string, name: string) => {
    const categoryDoc = doc(firestore, 'menu_categories', id);
    updateDocumentNonBlocking(categoryDoc, { name });
  };

  const deleteCategory = (id: string) => {
    // Note: This does not delete sub-collections or related dishes in this simple implementation.
    // A more robust solution would use a Firebase Function to handle cascading deletes.
    const categoryDoc = doc(firestore, 'menu_categories', id);
    deleteDocumentNonBlocking(categoryDoc);
    
    // Also delete dishes in that category
    const dishesToDelete = dishes?.filter(d => d.categoryId === id) || [];
    dishesToDelete.forEach(dish => {
        deleteDocumentNonBlocking(doc(firestore, 'menu_items', dish.id));
    });

  };

  const addDish = (name: string, categoryId: string) => {
    addDocumentNonBlocking(dishesCollection, { name, categoryId });
  };

  const updateDish = (id: string, name: string, categoryId: string) => {
    const dishDoc = doc(firestore, 'menu_items', id);
    updateDocumentNonBlocking(dishDoc, { name, categoryId });
  };

  const deleteDish = (id: string) => {
    const dishDoc = doc(firestore, 'menu_items', id);
    deleteDocumentNonBlocking(dishDoc);
  };
  
  const addOrder = (tableNo: string, items: Omit<OrderItem, 'id'>[]): Order => {
    const lastOrderNo = orders.reduce((max, o) => Math.max(max, o.orderNo), 0);
    const newOrder: Omit<Order, 'id'> = {
      orderNo: lastOrderNo + 1,
      tableNo,
      items,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const tempId = crypto.randomUUID();
    addDocumentNonBlocking(ordersCollection, newOrder);
    return { ...newOrder, id: tempId };
  };

  const updateOrder = (id: string, tableNo: string, items: Omit<OrderItem, 'id'>[]) => {
    const orderDoc = doc(firestore, 'orders', id);
    updateDocumentNonBlocking(orderDoc, { tableNo, items });
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    const orderDoc = doc(firestore, 'orders', id);
    updateDocumentNonBlocking(orderDoc, { status });
  };

  const deleteOrder = (id: string) => {
    const orderDoc = doc(firestore, 'orders', id);
    deleteDocumentNonBlocking(orderDoc);
  };

  const value: AppContextType = {
    categories: categories || [],
    dishes: dishes || [],
    orders: orders || [],
    isCategoriesLoading,
    isDishesLoading,
    isOrdersLoading,
    addCategory,
    updateCategory,
    deleteCategory,
    addDish,
    updateDish,
    deleteDish,
    addOrder,
    updateOrder,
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
