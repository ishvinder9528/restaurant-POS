'use client';

import { useState, ReactNode, useEffect, useMemo } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogFooter,
  ResponsiveDialogClose,
  ResponsiveDialogTrigger,
} from '@/components/ui/responsive-dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAppContext } from '@/context/AppContext';
import { Dish, Order, OrderItem } from '@/lib/types';
import { MinusCircle, PlusCircle, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import { Card } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from './ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [orderItems, setOrderItems] = useState<Omit<OrderItem, 'id'>[]>([]);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isCartOpen, setCartOpen] = useState(false);

  const isEditMode = !!orderToEdit;

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = onOpenChange || setInternalIsOpen;

  useEffect(() => {
    if (isOpen && orderToEdit) {
        setTableNo(orderToEdit.tableNo);
        setOrderItems(orderToEdit.items);
    }
  }, [isOpen, orderToEdit]);

  const dishesByCategoryId = useMemo(() => {
    const grouped: { [key: string]: Dish[] } = {};
    dishes.forEach(dish => {
        if (!grouped[dish.categoryId]) {
            grouped[dish.categoryId] = [];
        }
        if (dish.name.toLowerCase().includes(searchTerm.toLowerCase())) {
          grouped[dish.categoryId].push(dish);
        }
    });
    return grouped;
  }, [dishes, searchTerm]);

  const resetForm = () => {
    setTableNo('');
    setSearchTerm('');
    setOrderItems([]);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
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
     toast({
      title: "Added to order",
      description: `${dish.name} has been added.`,
    });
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
  
  const totalItems = orderItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleSaveOrder = () => {
    if (!tableNo.trim()) {
      toast({ title: "Validation Error", description: "Table number is required.", variant: 'destructive' });
      return;
    }
    if (orderItems.length === 0) {
      toast({ title: "Validation Error", description: "Please add at least one dish to the order.", variant: 'destructive' });
      setCartOpen(true);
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
    
    setCartOpen(false);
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
        
        <ScrollArea className="flex-1 min-h-0">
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
                  <div className="space-y-4 pt-2">
                    <Skeleton className="h-14 w-full rounded-xl" />
                    <Skeleton className="h-14 w-full rounded-xl" />
                    <Skeleton className="h-14 w-full rounded-xl" />
                  </div>
                </>
              ) : (
              <>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search for a dish..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 rounded-lg"
                />
              </div>

               <Accordion type="multiple" className="w-full space-y-2" defaultValue={categories.map(c => c.id)}>
                {categories.map(category => {
                  const categoryDishes = dishesByCategoryId[category.id] || [];
                  if(categoryDishes.length === 0 && searchTerm) return null;
                  return (
                    <AccordionItem key={category.id} value={category.id} className="border-b-0">
                      <Card className='rounded-xl shadow-sm'>
                        <AccordionTrigger className="font-semibold flex-1 text-base p-3 hover:no-underline rounded-xl">
                           <div className="flex items-center gap-3">
                             {category.name}
                             <Badge variant="secondary">{categoryDishes.length}</Badge>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent>
                           <div className="grid grid-cols-2 gap-3 p-4 pt-0">
                            {categoryDishes.length > 0 ? categoryDishes.map(dish => (
                                <Card key={dish.id} className="p-3 flex flex-col items-center justify-center text-center rounded-xl border-2 hover:border-primary transition-colors">
                                  <span className="text-sm font-semibold leading-tight mb-2 flex-grow flex items-center">{dish.name}</span>
                                  <Button size="icon" className="h-9 w-9 rounded-full shadow-lg" onClick={() => handleAddDish(dish)}>
                                    <PlusCircle className="h-5 w-5"/>
                                  </Button>
                                </Card>
                            )) : (
                              <div className="col-span-2">
                                  <p className="text-center text-sm text-muted-foreground py-4">No dishes found for this category.</p>
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </Card>
                    </AccordionItem>
                  )
                })}
              </Accordion>
              </>
              )}
            </div>
          </div>
        </ScrollArea>
        
        <SheetFooter className='p-4 border-t bg-card/80 backdrop-blur-sm flex-shrink-0'>
          <div className='flex items-center justify-between w-full'>
             <ResponsiveDialog open={isCartOpen} onOpenChange={setCartOpen}>
                <ResponsiveDialogTrigger asChild>
                    <Button variant="outline" className="h-12 rounded-xl font-bold px-6 relative">
                        <ShoppingBag className='mr-2 h-6 w-6 text-primary'/>
                        View Order
                        {totalItems > 0 && <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full flex items-center justify-center">{totalItems}</Badge>}
                    </Button>
                </ResponsiveDialogTrigger>
                <ResponsiveDialogContent className="flex flex-col h-[90vh] sm:h-auto">
                    <ResponsiveDialogHeader>
                        <ResponsiveDialogTitle>Current Order</ResponsiveDialogTitle>
                    </ResponsiveDialogHeader>
                    <div className='flex-1 min-h-0'>
                      {orderItems.length > 0 ? (
                      <ScrollArea className="h-full">
                          <div className="space-y-3 px-4 py-4 sm:p-0">
                          {orderItems.map(item => (
                              <div key={item.dishId} className="flex items-center justify-between p-2 rounded-lg bg-background">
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
                      </ScrollArea>
                      ) : (
                          <p className='text-muted-foreground text-center py-8'>Your cart is empty. Add some dishes!</p>
                      )}
                    </div>
                    <ResponsiveDialogFooter>
                        <ResponsiveDialogClose asChild>
                            <Button variant='outline' className='h-11 rounded-lg'>Continue Adding</Button>
                        </ResponsiveDialogClose>
                        <Button onClick={handleSaveOrder} disabled={isLoading} className='h-11 rounded-lg font-semibold'>Save Order</Button>
                    </ResponsiveDialogFooter>
                </ResponsiveDialogContent>
            </ResponsiveDialog>

            <Button onClick={handleSaveOrder} disabled={isLoading} className='h-12 rounded-xl font-bold px-6'>Save Order</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
