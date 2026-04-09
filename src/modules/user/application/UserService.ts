import { BaseService } from "../../../shared/core/BaseService";
import { UserResponseDTO } from "../dto/UserResponseDTO";
import { UserEntity } from "../infrastructure/mysql/entities/User";
import { UserRepository } from "../infrastructure/mysql/UserRepository";

export class UserService extends BaseService<UserEntity, UserResponseDTO> {
  constructor(userRepo: UserRepository) {
    super(userRepo);
  }
}