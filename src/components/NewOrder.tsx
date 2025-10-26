'use client';

import { useState, ReactNode, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetDescription,
} from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAppContext } from '@/context/AppContext';
import { Dish, Order, OrderItem } from '@/lib/types';
import { MinusCircle, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import { Card } from './ui/card';
import { Skeleton } from './ui/skeleton';

interface NewOrderProps {
  children: ReactNode;
  orderToEdit?: Order | null;
  onOrderSaved: (order: Order) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

export function NewOrder({ children, orderToEdit, onOrderSaved, onOpenChange }: NewOrderProps) {
  const { categories, dishes, addOrder, updateOrder, isCategoriesLoading, isDishesLoading } = useAppContext();
  const [isOpen, setOpen] = useState(false);
  const [tableNo, setTableNo] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [orderItems, setOrderItems] = useState<Omit<OrderItem, 'id'>[]>([]);
  const { toast } = useToast();

  const isEditMode = !!orderToEdit;

  useEffect(() => {
    if (isEditMode && orderToEdit) {
      setTableNo(orderToEdit.tableNo);
      setOrderItems(orderToEdit.items);
    }
  }, [isEditMode, orderToEdit]);

  const availableDishes = dishes.filter(d => {
    const categoryMatch = selectedCategory === 'all' || d.categoryId === selectedCategory;
    const searchMatch = d.name.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const resetForm = () => {
    setTableNo('');
    setSelectedCategory('all');
    setSearchTerm('');
    setOrderItems([]);
  };

  const handleOpenChange = (open: boolean) => {
    if (onOpenChange) {
      onOpenChange(open);
    } else {
      setOpen(open);
    }
    
    if (open && !isEditMode) {
      resetForm();
    }
  };

  const handleAddDish = (dish: Dish) => {
    const existingItem = orderItems.find(item => item.dishId === dish.id);
    if (existingItem) {
      handleUpdateQuantity(dish.id, existingItem.quantity + 1);
    } else {
      setOrderItems([...orderItems, { dishId: dish.id, dishName: dish.name, quantity: 1 }]);
    }
  };

  const handleUpdateQuantity = (dishId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveDish(dishId);
    } else {
      setOrderItems(orderItems.map(item => item.dishId === dishId ? { ...item, quantity } : item));
    }
  };

  const handleRemoveDish = (dishId: string) => {
    setOrderItems(orderItems.filter(item => item.dishId !== dishId));
  };
  
  const totalDishes = orderItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleSaveOrder = () => {
    if (!tableNo.trim()) {
      toast({ title: "Validation Error", description: "Table number is required.", variant: 'destructive' });
      return;
    }
    if (orderItems.length === 0) {
      toast({ title: "Validation Error", description: "Please add at least one dish to the order.", variant: 'destructive' });
      return;
    }
    
    if(isEditMode && orderToEdit) {
      updateOrder(orderToEdit.id, tableNo, orderItems);
      toast({ title: "Success", description: `Order #${orderToEdit.orderNo} has been updated.` });
    } else {
      const newOrder = addOrder(tableNo, orderItems);
      toast({ title: "Success", description: `Order #${newOrder.orderNo} has been created.` });
      onOrderSaved(newOrder);
    }
    
    handleOpenChange(false);
  };

  const isLoading = isCategoriesLoading || isDishesLoading;

  const Trigger = <SheetTrigger asChild onClick={() => handleOpenChange(true)}>{children}</SheetTrigger>;
  const openState = onOpenChange !== undefined ? onOpenChange : isOpen;
  const setOpenState = onOpenChange !== undefined ? handleOpenChange : setOpen;


  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      {!onOpenChange && <SheetTrigger asChild>{children}</SheetTrigger>}
      {onOpenChange && children}
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEditMode ? `Edit Order #${orderToEdit?.orderNo}` : 'Create New Order'}</SheetTitle>
          <SheetDescription>
            {isEditMode ? 'Modify the table number or items for this order.' : 'Add dishes and assign a table to create a new order.'}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full pr-6 -mr-6">
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="table-no">Table Number</Label>
                <Input id="table-no" value={tableNo} onChange={e => setTableNo(e.target.value)} placeholder="e.g., 5 or A2" />
              </div>

              <div className="space-y-2">
                <Label>Add Dishes</Label>
                {isLoading ? (
                  <>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  </>
                ) : (
                <>
                <div className="flex gap-2">
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter by category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search for a dish..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {availableDishes.length > 0 ? availableDishes.map(dish => (
                     <Card key={dish.id} className="p-2 flex flex-col items-center justify-center text-center">
                        <span className="text-sm font-medium leading-tight mb-2 flex-grow">{dish.name}</span>
                        <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => handleAddDish(dish)}>
                          <PlusCircle className="h-4 w-4"/>
                        </Button>
                      </Card>
                  )) : (
                    <div className="col-span-2">
                        <p className="text-center text-sm text-muted-foreground pt-4">No dishes found.</p>
                    </div>
                  )}
                </div>
                </>
                )}
              </div>

              {orderItems.length > 0 && (
                <div className="space-y-2">
                  <Label>Current Order ({totalDishes} items)</Label>
                  <div className="space-y-2">
                    {orderItems.map(item => (
                      <div key={item.dishId} className="flex items-center justify-between p-2 border rounded-md bg-secondary/50">
                        <span className="text-sm font-medium">{item.dishName}</span>
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleUpdateQuantity(item.dishId, item.quantity - 1)}><MinusCircle className="h-4 w-4"/></Button>
                          <span className="w-4 text-center">{item.quantity}</span>
                           <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleUpdateQuantity(item.dishId, item.quantity + 1)}><PlusCircle className="h-4 w-4"/></Button>
                           <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => handleRemoveDish(item.dishId)}><Trash2 className="h-4 w-4"/></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
        <SheetFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSaveOrder} disabled={isLoading}>Save Order</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
