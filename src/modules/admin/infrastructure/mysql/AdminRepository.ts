import { DataSource } from "typeorm";
import { AdminEntity } from "./entities/Admin";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { AdminResponseDTO } from "../../dto/AdminResponseDTO";
import { AdminMapper } from "./mappers/AdminMapper";

export class AdminRepository extends BaseRepository<
  AdminEntity,
  AdminResponseDTO
> {
  constructor(dataSource: DataSource) {
    super(AdminEntity, dataSource, new AdminMapper());
  }
}