import { IMapper } from "../../../../../shared/core/IMapper";
import { Category } from "../entities/Category";
import { CategoryResponseDTO } from "../../../dto/CategoryResponseDTO";

export class CategoryMapper implements IMapper<Category, CategoryResponseDTO> {
    toDTO(entity: Category): CategoryResponseDTO {
        return {
            id: entity.id,
            name: entity.name,
            icon: entity.icon,
            description: entity.description,
        };
    }
}