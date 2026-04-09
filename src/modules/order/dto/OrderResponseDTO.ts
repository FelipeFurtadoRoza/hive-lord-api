export interface OrderItemResponseDTO {
  id: number;
  orderId: number;
  productId: number;
  productName?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderResponseDTO {
  id: number;
  orderDate?: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  totalAmount: number;
  status: string;
  items: OrderItemResponseDTO[];
}