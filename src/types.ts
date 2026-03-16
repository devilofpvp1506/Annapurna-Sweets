export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  weight_options: string[];
  stock: number;
  image_url: string;
  rating: number;
  ingredients: string;
}

export interface CartItem extends Product {
  selectedWeight: string;
  quantity: number;
}

export interface Order {
  id: number;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  total: number;
  status: 'Order Placed' | 'Payment Pending' | 'Payment Verified' | 'Preparing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  items: CartItem[];
  payment_method: 'UPI' | 'COD';
  payment_status: 'Pending' | 'Verified' | 'Rejected';
  payment_screenshot?: string;
  location?: string;
  delivery_partner_id?: number | null;
  created_at: string;
}

export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
  hours: string;
  lat: number;
  lng: number;
}
