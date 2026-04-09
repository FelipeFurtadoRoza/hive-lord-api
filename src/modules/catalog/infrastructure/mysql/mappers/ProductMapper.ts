import { IMapper } from "../../../../../shared/core/IMapper";
import { Product } from "../entities/Product";
import { ProductResponseDTO } from "../../../dto/ProductResponseDTO";

export class ProductMapper implements IMapper<Product, ProductResponseDTO> {
  toDTO(entity: Product): ProductResponseDTO {
    return {
      id: entity.id,
      name: entity.name,
      shortDescription: entity.shortDescription,
      fullDescription: entity.fullDescription,
      price: entity.price,
      categoryId: entity.categoryId,
      imageUrl: entity.imageUrl,
      isActive: entity.isActive,
      minimumQuantity: entity.minimumQuantity,
      readyStock: entity.readyStock,
    };
  }
}