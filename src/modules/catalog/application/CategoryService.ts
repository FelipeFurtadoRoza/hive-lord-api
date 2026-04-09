import { BaseService } from "../../../shared/core/BaseService";
import { CategoryResponseDTO } from "../dto/CategoryResponseDTO";
import { Category } from "../infrastructure/mysql/entities/Category";
import { CategoryRepository } from "../infrastructure/mysql/CategoryRepository";

export class CategoryService extends BaseService<
    Category,
    CategoryResponseDTO
> {
    constructor(categoryRepo: CategoryRepository) {
        super(categoryRepo);
    }
}