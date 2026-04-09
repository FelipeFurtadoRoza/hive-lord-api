import { DataSource } from "typeorm";
import { Company } from "./entities/Company";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { CompanyResponseDTO } from "../../dto/CompanyResponseDTO";
import { CompanyMapper } from "./mappers/CompanyMapper";

export class CompanyRepository extends BaseRepository<
    Company,
    CompanyResponseDTO
> {
    constructor(dataSource: DataSource) {
        super(Company, dataSource, new CompanyMapper());
    }
}