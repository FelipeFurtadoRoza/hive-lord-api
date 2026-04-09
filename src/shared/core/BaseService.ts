import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import {
  BaseRepository,
  PaginationOptions,
  PaginatedResult,
} from "./BaseRepository";
import { ObjectLiteral, DeepPartial } from "typeorm";
import { Logger } from "./Logger";
import { AppError } from "./errors/AppError";

export abstract class BaseService<TEntity extends ObjectLiteral, TResponseDTO> {
  constructor(
    protected readonly repository: BaseRepository<TEntity, TResponseDTO>,
  ) { }

  async getAll(
    tenantId: number,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<TResponseDTO>> {
    try {
      return await this.repository.findAll(tenantId, options);
    } catch (error: any) {
      Logger.error({ error, options }, "Failed to fetch all entities");
      throw new AppError("Database retrieval failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }

  async getById(tenantId: number, id: string | number): Promise<TResponseDTO | null> {
    try {
      return await this.repository.findById(tenantId, id);
    } catch (error: any) {
      Logger.error({ error, id }, "Failed to find entity by ID");
      throw new AppError("Database lookup failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }

  async create(tenantId: number, data: DeepPartial<TEntity>): Promise<TResponseDTO> {
    try {
      return await this.repository.create(tenantId, data);
    } catch (error: any) {
      Logger.error({ error, data }, "Failed to create entity");
      throw new AppError("Database creation failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }

  async update(tenantId: number, id: string | number, data: DeepPartial<TEntity>): Promise<void> {
    try {
      await this.repository.update(tenantId, id, data);
    } catch (error: any) {
      Logger.error({ error, id, data }, "Failed to update entity");
      throw new AppError("Database update failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }

  async delete(tenantId: number, id: string | number): Promise<void> {
    try {
      await this.repository.delete(tenantId, id);
    } catch (error: any) {
      Logger.error({ error, id }, "Failed to delete entity");
      throw new AppError("Database deletion failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }

  async filter(tenantId: number, filters: Record<string, any>, options?: PaginationOptions): Promise<PaginatedResult<TResponseDTO>> {
    try {
      return await this.repository.findByFilters(tenantId, filters, options);
    } catch (error: any) {
      Logger.error({ error, filters, options }, "Failed to find entities by filters");
      throw new AppError("Database filter retrieval failed", 500, undefined, ErrorCode.DATABASE_ERROR);
    }
  }
}