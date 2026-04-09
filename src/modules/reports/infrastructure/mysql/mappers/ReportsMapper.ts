import { IMapper } from '../../../../../shared/core/IMapper';
import { ReportsEntity } from '../entities/Reports';
import { ReportsResponseDTO } from '../../../dto/ReportsResponseDTO';

export class ReportsMapper implements IMapper<ReportsEntity, ReportsResponseDTO> {
  toDTO(entity: ReportsEntity): ReportsResponseDTO {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}