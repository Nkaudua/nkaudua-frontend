export type OrderStatus = 'Pending' | 'Processing' | 'Out for Delivery' | 'Delivered';
export const STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Out for Delivery', 'Delivered'];
export type PaymentMethod = 'online' | 'cod';

export interface OrderLine {
  id: string;
  name: string;
  price: number;
  unit: string;
  qty: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; address: string; notes: string };
  payment: PaymentMethod;
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
}
