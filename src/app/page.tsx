'use client';

import { AppProvider } from '@/context/AppContext';
import Header from '@/components/Header';
import { OrderList } from '@/components/OrderList';
import { useState } from 'react';
import { Order } from '@/lib/types';
import { OrderConfirmationDialog } from '@/components/OrderConfirmationDialog';
import { useFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { useEffect } from 'react';

export default function Home() {
  const [orderToPrint, setOrderToPrint] = useState<Order | null>(null);
  const [isConfirmationOpen, setConfirmationOpen] = useState(false);
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  const handleOrderSaved = (order: Order) => {
    setOrderToPrint(order);
    setConfirmationOpen(true);
  };
  
  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    )
  }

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
