'use client';

import { MenuManager } from './MenuManager';
import { NewOrder } from './NewOrder';
import { Button } from './ui/button';
import { FileCog, Plus, PlusCircle } from 'lucide-react';
import type { Order } from '@/lib/types';
import Logo from './icons/Logo';
import { useIsMobile } from '@/hooks/use-mobile';
import { useState } from 'react';

interface HeaderProps {
  onOrderSaved: (order: Order) => void;
}

export default function Header({ onOrderSaved }: HeaderProps) {
  const isMobile = useIsMobile();
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between p-4 bg-background border-b shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Logo className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-xl font-headline font-bold text-foreground">
            KOT Manager
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <MenuManager>
            <Button variant="outline" className="rounded-full">
              <FileCog className="mr-2 h-4 w-4" />
              Menu
            </Button>
          </MenuManager>
          {!isMobile && (
            <NewOrder onOrderSaved={onOrderSaved}>
              <Button className="rounded-full font-semibold">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Order
              </Button>
            </NewOrder>
          )}
        </div>
      </header>

      {isMobile && (
        <NewOrder onOrderSaved={onOrderSaved} isOpen={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
          <Button
            className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-20"
            size="icon"
          >
            <Plus className="h-8 w-8" />
          </Button>
        </NewOrder>
      )}
    </>
  );
}
