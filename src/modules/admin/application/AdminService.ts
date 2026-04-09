import { BaseService } from "../../../shared/core/BaseService";
import { AdminResponseDTO } from "../dto/AdminResponseDTO";
import { AdminEntity } from "../infrastructure/mysql/entities/Admin";
import { AdminRepository } from "../infrastructure/mysql/AdminRepository";

export class AdminService extends BaseService<AdminEntity, AdminResponseDTO> {
  constructor(adminRepo: AdminRepository) {
    super(adminRepo);
  }
}