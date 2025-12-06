export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  totalPrice: number;
  orderDate: string;
  status: string;
  address: string;
  phone: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  img: string;
}