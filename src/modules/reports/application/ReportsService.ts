import { ReportsRepository } from '../infrastructure/mysql/ReportsRepository';
import { GenerateBIDTO } from '../domain/dtos/GenerateBIDTO';
import { OrderEntity } from '../../order/infrastructure/mysql/entities/Order';

export class ReportsService {
  constructor(private readonly repository: ReportsRepository) { }

  async generateBIReport(tenantId: number, filters: GenerateBIDTO): Promise<any[]> {
    const orders = await this.repository.fetchFilteredOrdersForBI(tenantId, filters);

    if (!orders || orders.length === 0) {
      return [];
    }


    const jsonContent = [];

    for (const order of orders) {
      const orderDate = new Date(order.orderDate).toISOString();
      const customerName = order.customerName;
      const customerEmail = order.customerEmail || '';
      const totalAmount = Number(order.totalAmount || 0);

      if (order.items && order.items.length > 0) {
        for (const item of order.items) {
          const prod: any = await item.product;

          let catName = 'Sem Categoria';
          if (prod) {
            const category = await prod.category;
            catName = category?.name || 'Sem Categoria';
          }

          const row = {
            "ID_Pedido": order.id,
            "Data_Pedido": orderDate,
            "Cliente": customerName,
            "Email_Cliente": customerEmail,
            "Status": order.status,
            "Nome_Produto": prod?.name || 'Produto Não Encontrado',
            "Categoria": catName,
            "Quantidade": item.quantity || 0,
            "Preco_Unitario": Number(item.unitPrice || 0),
            "Total_Item": (item.quantity || 0) * Number(item.unitPrice || 0),
            "Total_Pedido": totalAmount
          };
          jsonContent.push(row);
        }
      } else {
        const row = {
          "ID_Pedido": order.id,
          "Data_Pedido": orderDate,
          "Cliente": customerName,
          "Email_Cliente": customerEmail,
          "Status": order.status,
          "Nome_Produto": '',
          "Categoria": '',
          "Quantidade": '',
          "Preco_Unitario": '',
          "Total_Item": '',
          "Total_Pedido": totalAmount
        };
        jsonContent.push(row);
      }
    }

    return jsonContent;
  }

  private escapeCsv(field: string): string {
    if (!field) return "";
    let escaped = field.replace(/"/g, '""');
    if (escaped.search(/("|,|\n)/g) >= 0) {
      escaped = `"${escaped}"`;
    }
    return escaped;
  }
}