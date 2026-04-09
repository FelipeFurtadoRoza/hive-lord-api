import { IMapper } from "../../../../../shared/core/IMapper";
import { OrderEntity } from "../entities/Order";
import { OrderResponseDTO } from "../../../dto/OrderResponseDTO";

export class OrderMapper implements IMapper<OrderEntity, OrderResponseDTO> {
  toDTO(entity: OrderEntity): OrderResponseDTO {
    const mappedItems =
      entity.items && Array.isArray(entity.items)
        ? entity.items.map((item: any) => ({
          id: item.id,
          orderId: item.orderId,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.quantity * item.unitPrice,
        }))
        : [];

    return {
      id: entity.id,
      orderDate: entity.orderDate ? entity.orderDate.toISOString() : undefined,
      customerName: entity.customerName,
      customerPhone: entity.customerPhone,
      customerEmail: entity.customerEmail,
      customerAddress: entity.customerAddress,
      totalAmount: entity.totalAmount,
      status: entity.status,
      items: mappedItems,
    };
  }
}