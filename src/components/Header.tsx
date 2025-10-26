'use client';

import { MenuManager } from './MenuManager';
import { NewOrder } from './NewOrder';
import { Button } from './ui/button';
import { FileCog, PlusCircle } from 'lucide-react';
import type { Order } from '@/lib/types';
import Logo from './icons/Logo';

interface HeaderProps {
  onOrderSaved: (order: Order) => void;
}

export default function Header({ onOrderSaved }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 bg-card border-b shadow-sm sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <Logo className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-headline font-semibold text-foreground">
          KOT Manager
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <MenuManager>
          <Button variant="outline" size="sm">
            <FileCog className="mr-2 h-4 w-4" />
            Menu
          </Button>
        </MenuManager>
        <NewOrder onOrderSaved={onOrderSaved}>
          <Button size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </NewOrder>
      </div>
    </header>
  );
}
