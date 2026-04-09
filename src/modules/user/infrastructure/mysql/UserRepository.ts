import { DataSource } from "typeorm";
import { UserEntity } from "./entities/User";
import { BaseRepository } from "../../../../shared/core/BaseRepository";
import { UserResponseDTO } from "../../dto/UserResponseDTO";
import { UserMapper } from "./mappers/UserMapper";

export class UserRepository extends BaseRepository<
  UserEntity,
  UserResponseDTO
> {
  constructor(dataSource: DataSource) {
    super(UserEntity, dataSource, new UserMapper());
  }
}