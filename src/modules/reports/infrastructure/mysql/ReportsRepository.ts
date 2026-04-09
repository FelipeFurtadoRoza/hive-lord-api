import { Repository, DataSource } from 'typeorm';
import { GenerateBIDTO } from '../../domain/dtos/GenerateBIDTO';
import { OrderEntity } from '../../../order/infrastructure/mysql/entities/Order';

export class ReportsRepository {
  private repository: Repository<OrderEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(OrderEntity);
  }

  async fetchFilteredOrdersForBI(tenantId: number, filters: GenerateBIDTO): Promise<OrderEntity[]> {
    const query = this.repository.createQueryBuilder("order")
      .leftJoinAndSelect("order.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("product.category", "category")
      .where("order.tenantId = :tenantId", { tenantId })
      .andWhere("order.status != 'CANCELLED'");

    if (filters.startDate) {
      query.andWhere("order.orderDate >= :startDate", { startDate: new Date(filters.startDate) });
    }

    if (filters.endDate) {
      query.andWhere("order.orderDate <= :endDate", { endDate: new Date(filters.endDate) });
    }

    if (filters.minOrderValue !== undefined) {
      query.andWhere("order.totalAmount >= :min", { min: filters.minOrderValue });
    }

    if (filters.maxOrderValue !== undefined) {
      query.andWhere("order.totalAmount <= :max", { max: filters.maxOrderValue });
    }

    const orders = await query.getMany();

    if (filters.categoryIds && filters.categoryIds.length > 0) {
      return orders.filter(order => {
        if (!order.items) return false;
        return order.items.some((item: any) => {
          const catId = item.product?.category?.id;
          return catId ? filters.categoryIds!.includes(catId) : false;
        });
      });
    }

    return orders;
  }
}