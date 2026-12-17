/* Orders are kept in localStorage until a backend exists. */

export type OrderStatus = 'Pending' | 'Processing' | 'Out for Delivery' | 'Delivered';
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

const KEY = 'nk_orders';

const mock = (id: string, name: string, total: number, status: OrderStatus, daysAgo: number): Order => ({
  id,
  createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  customer: { name, phone: '0803 123 4567', address: 'Uyo, Akwa Ibom', notes: '' },
  payment: 'cod',
  lines: [],
  subtotal: total - 1000,
  delivery: 1000,
  total,
  status,
});

/** Demo orders shown in the admin dashboard and track page. */
export const MOCK_ORDERS: Order[] = [
  mock('NK2456', 'Aniekan Udo', 15000, 'Pending', 0),
  mock('NK2455', 'Grace Effiong', 12500, 'Processing', 1),
  mock('NK2454', 'Emem Bassey', 18000, 'Delivered', 2),
];

export function loadOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Order[];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order) {
  localStorage.setItem(KEY, JSON.stringify([order, ...loadOrders()]));
}

export function findOrder(id: string): Order | undefined {
  const clean = id.trim().replace(/^#/, '').toUpperCase();
  return [...loadOrders(), ...MOCK_ORDERS].find((o) => o.id === clean);
}

export function newOrderId() {
  return 'NK' + Math.floor(2457 + Math.random() * 7000);
}
