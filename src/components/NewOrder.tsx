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
import { MinusCircle, PlusCircle, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import { Card } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';

interface NewOrderProps {
  children: ReactNode;
  orderToEdit?: Order | null;
  onOrderSaved: (order: Order) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

export function NewOrder({ children, orderToEdit, onOrderSaved, isOpen: externalIsOpen, onOpenChange }: NewOrderProps) {
  const { categories, dishes, addOrder, updateOrder, isCategoriesLoading, isDishesLoading } = useAppContext();
  
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [tableNo, setTableNo] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [orderItems, setOrderItems] = useState<Omit<OrderItem, 'id'>[]>([]);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const isEditMode = !!orderToEdit;

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = onOpenChange || setInternalIsOpen;

  useEffect(() => {
    if (isEditMode && orderToEdit && isOpen) {
      setTableNo(orderToEdit.tableNo);
      setOrderItems(orderToEdit.items);
    }
  }, [isEditMode, orderToEdit, isOpen]);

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
    setIsOpen(open);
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


  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col w-full sm:max-w-lg p-0" side={isMobile ? 'bottom' : 'right'}>
        <SheetHeader className='p-6 pb-4'>
          <SheetTitle>{isEditMode ? `Edit Order #${orderToEdit?.orderNo}` : 'Create New Order'}</SheetTitle>
          <SheetDescription>
            {isEditMode ? 'Modify the table number or items for this order.' : 'Add dishes and assign a table to create a new order.'}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="space-y-6 px-6 pb-6">
              <div>
                <Label htmlFor="table-no" className='font-semibold'>Table Number</Label>
                <Input id="table-no" value={tableNo} onChange={e => setTableNo(e.target.value)} placeholder="e.g., 5 or A2" className='h-12 rounded-lg mt-2' />
              </div>

              <div className="space-y-4">
                <Label className='font-semibold'>Add Dishes</Label>
                {isLoading ? (
                  <>
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                      <Skeleton className="h-28 w-full rounded-xl" />
                    </div>
                  </>
                ) : (
                <>
                <div className="flex gap-2">
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className='h-12 rounded-lg'>
                        <SelectValue placeholder="Filter by category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                </div>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="Search for a dish..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {availableDishes.length > 0 ? availableDishes.map(dish => (
                     <Card key={dish.id} className="p-3 flex flex-col items-center justify-center text-center rounded-xl border-2 hover:border-primary transition-colors">
                        <span className="text-sm font-semibold leading-tight mb-2 flex-grow flex items-center">{dish.name}</span>
                        <Button size="icon" className="h-9 w-9 rounded-full shadow-lg" onClick={() => handleAddDish(dish)}>
                          <PlusCircle className="h-5 w-5"/>
                        </Button>
                      </Card>
                  )) : (
                    <div className="col-span-2">
                        <p className="text-center text-sm text-muted-foreground pt-8">No dishes found.</p>
                    </div>
                  )}
                </div>
                </>
                )}
              </div>

              {orderItems.length > 0 && (
                <div className="space-y-3">
                  <Label className='font-semibold'>Current Order</Label>
                  <Card className='p-3 rounded-xl bg-background'>
                  <div className="space-y-3">
                    {orderItems.map(item => (
                      <div key={item.dishId} className="flex items-center justify-between p-2 rounded-lg">
                        <span className="text-sm font-semibold flex-1">{item.dishName}</span>
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" onClick={() => handleUpdateQuantity(item.dishId, item.quantity - 1)}><MinusCircle className="h-5 w-5"/></Button>
                          <span className="w-5 text-center font-bold">{item.quantity}</span>
                           <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" onClick={() => handleUpdateQuantity(item.dishId, item.quantity + 1)}><PlusCircle className="h-5 w-5"/></Button>
                           <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full text-destructive" onClick={() => handleRemoveDish(item.dishId)}><Trash2 className="h-5 w-5"/></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  </Card>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
        <SheetFooter className='p-4 border-t bg-card/80 backdrop-blur-sm'>
          <div className='flex items-center justify-between w-full'>
            <div className='flex items-center gap-2'>
              <ShoppingBag className='h-6 w-6 text-primary'/>
              <span className='font-bold text-lg'>{totalDishes} items</span>
            </div>
            <Button onClick={handleSaveOrder} disabled={isLoading} className='h-12 rounded-xl font-bold px-6'>Save Order</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
