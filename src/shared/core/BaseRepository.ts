import {
  Repository,
  ObjectLiteral,
  DeepPartial,
  DataSource,
  EntityTarget,
  FindOptionsWhere,
  FindManyOptions,
} from "typeorm";
import { IMapper } from "./IMapper";

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export abstract class BaseRepository<
  TEntity extends ObjectLiteral,
  TResponseDTO,
> {
  protected readonly repository: Repository<TEntity>;
  protected readonly mapper: IMapper<TEntity, TResponseDTO>;

  constructor(
    entity: EntityTarget<TEntity>,
    dataSource: DataSource,
    mapper: IMapper<TEntity, TResponseDTO>,
  ) {
    this.repository = dataSource.getRepository(entity);
    this.mapper = mapper;
  }

  async findAll(
    tenantId: number,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<TResponseDTO>> {
    const page = Math.max(1, options?.page || 1);
    const limit = Math.max(1, options?.limit || 10);
    const skip = (page - 1) * limit;

    const [entities, total] = await this.repository.findAndCount({
      where: { tenantId } as any,
      skip,
      take: limit,
    } as FindManyOptions<TEntity>);

    return {
      data: entities.map((entity) => this.mapper.toDTO(entity)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(tenantId: number, id: string | number): Promise<TResponseDTO | null> {
    const options = { id, tenantId } as unknown as FindOptionsWhere<TEntity>;
    const entity = await this.repository.findOneBy(options);
    return entity ? this.mapper.toDTO(entity) : null;
  }

  async create(tenantId: number, data: DeepPartial<TEntity>): Promise<TResponseDTO> {
    const payload = { ...data, tenantId };
    const entityInstance = this.repository.create(payload as DeepPartial<TEntity>);
    const savedEntity = await this.repository.save(entityInstance);
    return this.mapper.toDTO(savedEntity);
  }

  async update(tenantId: number, id: string | number, data: DeepPartial<TEntity>): Promise<void> {
    const options = { id, tenantId } as unknown as FindOptionsWhere<TEntity>;
    await this.repository.update(options, data as any);
  }

  async delete(tenantId: number, id: string | number): Promise<void> {
    const options = { id, tenantId } as unknown as FindOptionsWhere<TEntity>;
    await this.repository.delete(options as any);
  }

  protected readonly dateColumn: string = "createdAt";
  protected readonly searchableColumns: string[] = ["name"];

  async findByFilters(
    tenantId: number,
    filters: Record<string, any>,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<TResponseDTO>> {
    const page = Math.max(1, options?.page || 1);
    const limit = Math.max(1, options?.limit || 10);
    const skip = (page - 1) * limit;

    const queryBuilder = this.repository.createQueryBuilder("entity");
    queryBuilder.where("entity.tenantId = :tenantId", { tenantId });

    if (filters) {
      const dateCol = this.dateColumn;
      const searchableCols = this.searchableColumns;

      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "")
          return;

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