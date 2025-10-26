'use client';

import { Order, OrderStatus } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAppContext } from '@/context/AppContext';
import { Button } from './ui/button';
import { Trash2 } from 'lucide-react';
import { Card } from './ui/card';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const { updateOrderStatus, deleteOrder } = useAppContext();

  const getStatusClass = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-destructive/80 text-destructive-foreground hover:bg-destructive';
      case 'preparing':
        return 'bg-accent text-accent-foreground hover:bg-accent/90 border-accent-foreground/20';
      case 'completed':
        return 'bg-success text-success-foreground hover:bg-success/90';
      default:
        return '';
    }
  };

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteOrder(order.id);
  }

  return (
    <Card>
      <Accordion type="single" collapsible>
        <AccordionItem value={order.id} className="border-b-0">
          <AccordionTrigger className="p-4 hover:no-underline">
            <div className="flex items-center justify-between w-full">
              <div className="flex flex-col items-start gap-1">
                 <Badge variant="outline">Order #{order.orderNo}</Badge>
                 <span className="font-semibold text-lg font-headline">Table {order.tableNo}</span>
              </div>
              <Badge className={cn("capitalize text-sm", getStatusClass(order.status))}>
                {order.status}
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-0">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Items ({totalItems})</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {order.items.map(item => (
                    <li key={item.dishId} className="flex justify-between">
                      <span>{item.dishName}</span>
                      <span className="font-medium">{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Select
                  value={order.status}
                  onValueChange={(value: OrderStatus) => updateOrderStatus(order.id, value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Update status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="preparing">Preparing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                {order.status === 'completed' && (
                  <Button variant="destructive" size="sm" onClick={handleDelete}>
                    <Trash2 className="mr-2 h-4 w-4"/>
                    Delete
                  </Button>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
