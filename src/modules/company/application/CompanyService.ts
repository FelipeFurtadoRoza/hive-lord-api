import { BaseService } from "../../../shared/core/BaseService";
import { CompanyResponseDTO } from "../dto/CompanyResponseDTO";
import { Company } from "../infrastructure/mysql/entities/Company";
import { CompanyRepository } from "../infrastructure/mysql/CompanyRepository";
import { AppDataSource } from "../../../shared/infrastructure/configuration/database";
import { TenantConfig } from "../../../shared/infrastructure/mysql/entities/TenantConfig";

export class CompanyService extends BaseService<Company, CompanyResponseDTO> {
    constructor(companyRepo: CompanyRepository) {
        super(companyRepo);
    }

    async getById(tenantId: number, id: number): Promise<CompanyResponseDTO | null> {
        const company = await super.getById(tenantId, id);
        if (company) {
            const tenantConfigRepo = AppDataSource.getRepository(TenantConfig);
            const tenantConfig = await tenantConfigRepo.findOne({ where: { id: tenantId } });
            if (tenantConfig) {
                company.paymentEnabled = tenantConfig.paymentEnabled;
            }
        }
        return company;
    }

    async update(tenantId: number, id: number, itemDTO: any): Promise<void> {
        const { paymentEnabled, ...companyUpdateData } = itemDTO;

        await super.update(tenantId, id, companyUpdateData);

        if (paymentEnabled !== undefined) {
            const tenantConfigRepo = AppDataSource.getRepository(TenantConfig);
            const tenantConfig = await tenantConfigRepo.findOne({ where: { id: tenantId } });
            if (tenantConfig) {
                tenantConfig.paymentEnabled = paymentEnabled;
                await tenantConfigRepo.save(tenantConfig);
            }
        }
    }
}