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
import { Edit, Printer, Trash2 } from 'lucide-react';
import { Card } from './ui/card';
import { useState, useRef } from 'react';
import { NewOrder } from './NewOrder';
import PrintLayout from './PrintLayout';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const { updateOrderStatus, deleteOrder } = useAppContext();
  const [isEditSheetOpen, setEditSheetOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const getStatusClass = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-destructive/80 text-destructive-foreground hover:bg-destructive';
      case 'preparing':
        return 'bg-amber-500 text-white hover:bg-amber-600 border-amber-500';
      case 'completed':
        return 'bg-green-500 text-white hover:bg-green-600';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    if (printContent) {
        const printWindow = window.open('', '_blank', 'height=600,width=800');
        if (printWindow) {
            printWindow.document.write('<html><head><title>Print KOT</title>');
            printWindow.document.write(`
                <style>
                    body {
                        font-family: monospace;
                        font-size: 10pt;
                        width: 80mm;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    th, td {
                        padding: 2px 0;
                    }
                    th {
                      border-bottom: 1px dashed black;
                    }
                </style>
            `);
            printWindow.document.write('</head><body>');
            printWindow.document.write(printContent.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    }
  };

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteOrder(order.id);
  }

  const handleOrderSaved = () => {
    // We don't need to do anything here for now when an order is edited.
    // The confirmation dialog is only for new orders.
  }

  const handleTriggerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditSheetOpen(true);
  }

  return (
    <>
      <Card className="rounded-2xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-1 bg-card">
        <Accordion type="single" collapsible>
          <AccordionItem value={order.id} className="border-b-0">
            <AccordionTrigger className="p-4 hover:no-underline">
              <div className="flex items-center justify-between w-full">
                <div className="flex flex-col items-start gap-1">
                  <span className="font-bold text-lg font-headline">Table {order.tableNo}</span>
                  <Badge variant="outline" className='border-primary/50 text-primary'>Order #{order.orderNo}</Badge>
                </div>
                <Badge className={cn("capitalize text-sm font-semibold rounded-lg px-3 py-1", getStatusClass(order.status))}>
                  {order.status}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent className="p-4 pt-0">
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-foreground">Items ({totalItems})</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {order.items.map(item => (
                      <li key={item.dishId} className="flex justify-between">
                        <span>{item.dishName}</span>
                        <span className="font-medium text-foreground">x{item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-2">
                  <Select
                    value={order.status}
                    onValueChange={(value: OrderStatus) => updateOrderStatus(order.id, value)}
                  >
                    <SelectTrigger className="h-11 rounded-lg">
                      <SelectValue placeholder="Update status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="preparing">Preparing</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className='grid grid-cols-2 gap-2'>
                    <Button variant="outline" className="h-11 rounded-lg" onClick={handlePrint}>
                      <Printer className="mr-2 h-4 w-4"/>
                      Print
                    </Button>
                    <NewOrder 
                      orderToEdit={order} 
                      onOrderSaved={handleOrderSaved} 
                      isOpen={isEditSheetOpen}
                      onOpenChange={setEditSheetOpen}
                    >
                      <Button variant="outline" className="h-11 rounded-lg w-full" onClick={handleTriggerClick}>
                        <Edit className="mr-2 h-4 w-4"/>
                        Edit
                      </Button>
                    </NewOrder>
                  </div>
                  {order.status === 'completed' && (
                    <Button variant="destructive" className="h-11 rounded-lg font-semibold" onClick={handleDelete}>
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
      <div className="hidden">
        <PrintLayout ref={printRef} order={order} />
      </div>
    </>
  );
}
