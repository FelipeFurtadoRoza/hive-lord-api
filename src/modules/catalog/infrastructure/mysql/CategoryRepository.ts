import { DataSource } from "typeorm";
import { Category } from "./entities/Category";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { CategoryResponseDTO } from "../../dto/CategoryResponseDTO";
import { CategoryMapper } from "./mappers/CategoryMapper";

export class CategoryRepository extends BaseRepository<
    Category,
    CategoryResponseDTO
> {
    constructor(dataSource: DataSource) {
        super(Category, dataSource, new CategoryMapper());
    }
}