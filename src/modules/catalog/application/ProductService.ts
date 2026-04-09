import { BaseService } from "../../../shared/core/BaseService";
import { Logger } from "../../../shared/core/Logger";
import { RedisCacheService } from "../../../shared/infrastructure/cache/RedisCacheService";
import { ProductResponseDTO } from "../dto/ProductResponseDTO";
import { Product } from "../infrastructure/mysql/entities/Product";
import { ProductRepository } from "../infrastructure/mysql/ProductRepository";

export class ProductService extends BaseService<Product, ProductResponseDTO> {
  private readonly cacheService: RedisCacheService;

  constructor(productRepo: ProductRepository) {
    super(productRepo);
    this.cacheService = new RedisCacheService();
  }

  async getAll(tenantId: number, options?: any): Promise<any> {
    const cacheKey = `products:list:${tenantId}:${JSON.stringify(options || {})}`;

    const cachedData = await this.cacheService.get<any>(cacheKey);
    if (cachedData) {
      Logger.info({ cacheKey }, "Product Cache HIT => Returning from Redis");
      return cachedData;
    }

    Logger.info({ cacheKey }, "Product Cache MISS => Fetching from MySQL");
    const dbData = await super.getAll(tenantId, options);

    await this.cacheService.set(cacheKey, dbData, 3600);
    return dbData;
  }

  async getById(tenantId: number, id: string | number): Promise<ProductResponseDTO | null> {
    const cacheKey = `products:detail:${tenantId}:${id}`;

    const cachedData = await this.cacheService.get<ProductResponseDTO>(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    const dbData = await super.getById(tenantId, id);
    if (dbData) {
      await this.cacheService.set(cacheKey, dbData, 3600);
    }

    return dbData;
  }

  async create(tenantId: number, data: any): Promise<ProductResponseDTO> {
    const result = await super.create(tenantId, data);
    await this.cacheService.invalidate(`products:`);
    return result;
  }

  async update(tenantId: number, id: string | number, data: any): Promise<void> {
    await super.update(tenantId, id, data);
    await this.cacheService.invalidate(`products:`);
  }

  async delete(tenantId: number, id: string | number): Promise<void> {
    await super.delete(tenantId, id);
    await this.cacheService.invalidate(`products:`);
  }
}