import { DataSource, DeepPartial } from "typeorm";
import { OrderEntity } from "./entities/Order";
import { OrderItem } from "./entities/OrderItem";
import { BaseRepository, PaginationOptions, PaginatedResult } from "../../../../shared/core/BaseRepository";
import { FindOptionsWhere } from "typeorm";
import { OrderResponseDTO } from "../../dto/OrderResponseDTO";
import { OrderMapper } from "./mappers/OrderMapper";

export class OrderRepository extends BaseRepository<
  OrderEntity,
  OrderResponseDTO
> {
  private customDataSource: DataSource;

  protected readonly dateColumn = "orderDate";

  constructor(dataSource: DataSource) {
    super(OrderEntity, dataSource, new OrderMapper());
    this.customDataSource = dataSource;
  }

  override async create(tenantId: number, data: DeepPartial<OrderEntity>): Promise<OrderResponseDTO> {
    const { items, ...orderData } = data as any;

    return await this.customDataSource.transaction(async (manager) => {
      const orderInstance = manager.create(OrderEntity, { ...orderData, tenantId });
      const savedOrder = await manager.save(orderInstance);

      if (items && items.length > 0) {
        const itemInstances = items.map((item: any) => manager.create(OrderItem, {
          ...item,
          tenantId,
          orderId: savedOrder.id
        }));
        await manager.save(itemInstances);
        savedOrder.items = itemInstances;
      }

      return this.mapper.toDTO(savedOrder);
    });
  }

  override async findAll(
    tenantId: number,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<OrderResponseDTO>> {
    const page = Math.max(1, options?.page || 1);
    const limit = Math.max(1, options?.limit || 10);
    const skip = (page - 1) * limit;

    const [entities, total] = await this.repository.findAndCount({
      where: { tenantId } as any,
      relations: ["items"],
      skip,
      take: limit,
      order: { [this.dateColumn]: "DESC" } as any
    });

    return {
      data: entities.map((entity) => this.mapper.toDTO(entity)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  override async findById(tenantId: number, id: string | number): Promise<OrderResponseDTO | null> {
    const options = { id, tenantId } as unknown as FindOptionsWhere<OrderEntity>;
    const entity = await this.repository.findOne({ where: options, relations: ["items"] });
    return entity ? this.mapper.toDTO(entity) : null;
  }

  override async findByFilters(
    tenantId: number,
    filters: Record<string, any>,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<OrderResponseDTO>> {
    const page = Math.max(1, options?.page || 1);
    const limit = Math.max(1, options?.limit || 10);
    const skip = (page - 1) * limit;

    const queryBuilder = this.repository.createQueryBuilder("entity");
    queryBuilder.leftJoinAndSelect("entity.items", "items");
    queryBuilder.where("entity.tenantId = :tenantId", { tenantId });

    if (filters) {
      const dateCol = this.dateColumn;
      const searchableCols = this.searchableColumns || ["customerName"];

      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;

        if (key === "startDate" || key === "minDate")
          queryBuilder.andWhere(`entity.${dateCol} >= :startDate`, { startDate: value });
        else if (key === "endDate" || key === "maxDate")
          queryBuilder.andWhere(`entity.${dateCol} <= :endDate`, { endDate: value });
        else if (searchableCols.includes(key))
          queryBuilder.andWhere(`entity.${key} LIKE :${key}`, { [key]: `%${value}%` });
        else
          queryBuilder.andWhere(`entity.${key} = :${key}`, { [key]: value });
      });
    }

    const [entities, total] = await queryBuilder
      .orderBy(`entity.${this.dateColumn}`, "DESC")
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: entities.map((entity) => this.mapper.toDTO(entity)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}