import { Order } from '@/lib/types';
import { forwardRef } from 'react';

interface PrintLayoutProps {
  order: Order;
}

const PrintLayout = forwardRef<HTMLDivElement, PrintLayoutProps>(({ order }, ref) => {
  return (
    <div ref={ref} className="p-2 text-black bg-white font-mono">
      <style type="text/css" media="print">
        {`
          @page { size: 80mm auto; margin: 0; }
          body { margin: 0; padding: 5mm; }
        `}
      </style>
      <div className="text-center mb-4">
        <h2 className="text-lg font-bold">KOT</h2>
      </div>
      <div className="flex justify-between text-sm mb-2">
        <span>Order #: {order.orderNo}</span>
        <span>Table: {order.tableNo}</span>
      </div>
      <div className="text-xs mb-4">
        {new Date(order.createdAt).toLocaleString()}
      </div>
      <hr className="border-dashed border-black my-2" />
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left pb-1">Item</th>
            <th className="text-right pb-1">Qty</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={index}>
              <td>{item.dishName}</td>
              <td className="text-right">{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr className="border-dashed border-black my-2" />
    </div>
  );
});

PrintLayout.displayName = 'PrintLayout';

export default PrintLayout;
