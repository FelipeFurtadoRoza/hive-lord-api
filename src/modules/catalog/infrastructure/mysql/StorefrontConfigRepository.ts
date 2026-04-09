import { DataSource } from "typeorm";
import { StorefrontConfig } from "./entities/StorefrontConfig";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { StorefrontConfigResponseDTO } from "../../dto/StorefrontConfigResponseDTO";
import { StorefrontConfigMapper } from "./mappers/StorefrontConfigMapper";

export class StorefrontConfigRepository extends BaseRepository<
    StorefrontConfig,
    StorefrontConfigResponseDTO
> {
    constructor(dataSource: DataSource) {
        super(StorefrontConfig, dataSource, new StorefrontConfigMapper());
    }
}