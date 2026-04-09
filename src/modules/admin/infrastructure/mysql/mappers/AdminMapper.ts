import { IMapper } from "../../../../../shared/core/IMapper";
import { AdminEntity } from "../entities/Admin";
import { AdminResponseDTO } from "../../../dto/AdminResponseDTO";

export class AdminMapper implements IMapper<AdminEntity, AdminResponseDTO> {
  toDTO(entity: AdminEntity): AdminResponseDTO {
    return {
      id: entity.id,
      username: entity.username,
    };
  }
}