import { DataSource } from "typeorm";
import { Product } from "./entities/Product";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { ProductResponseDTO } from "../../dto/ProductResponseDTO";
import { ProductMapper } from "./mappers/ProductMapper";

export class ProductRepository extends BaseRepository<
  Product,
  ProductResponseDTO
> {
  constructor(dataSource: DataSource) {
    super(Product, dataSource, new ProductMapper());
  }
}