import { IMapper } from "../../../../../shared/core/IMapper";
import { UserEntity } from "../entities/User";
import { UserResponseDTO } from "../../../dto/UserResponseDTO";

export class UserMapper implements IMapper<UserEntity, UserResponseDTO> {
  toDTO(entity: UserEntity): UserResponseDTO {
    return {
      id: entity.id,
      name: entity.name,
      email: entity.email,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}