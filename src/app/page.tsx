'use client';

import { AppProvider } from '@/context/AppContext';
import Header from '@/components/Header';
import { OrderList } from '@/components/OrderList';
import { useState } from 'react';
import { Order } from '@/lib/types';
import { OrderConfirmationDialog } from '@/components/OrderConfirmationDialog';

export default function Home() {
  const [orderToPrint, setOrderToPrint] = useState<Order | null>(null);
  const [isConfirmationOpen, setConfirmationOpen] = useState(false);

  const handleOrderSaved = (order: Order) => {
    setOrderToPrint(order);
    setConfirmationOpen(true);
  };

  return (
    <AppProvider>
      <div className="flex flex-col h-screen bg-background">
        <Header onOrderSaved={handleOrderSaved} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <OrderList />
        </main>
      </div>
      {orderToPrint && (
        <OrderConfirmationDialog
          order={orderToPrint}
          isOpen={isConfirmationOpen}
          onOpenChange={setConfirmationOpen}
        />
      )}
    </AppProvider>
  );
}
