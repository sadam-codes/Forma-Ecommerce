export interface OrderItem {
  id: string;
  productId: string | null;
  name: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: string;
}

export interface Order {
  id: string;
  totalAmount: string;
  status: string;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderPage {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
