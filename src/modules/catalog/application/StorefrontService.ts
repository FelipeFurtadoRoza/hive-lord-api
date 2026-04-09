import { CompanyRepository } from "../../company/infrastructure/mysql/CompanyRepository";
import { CategoryRepository } from "../../catalog/infrastructure/mysql/CategoryRepository";
import { ProductRepository } from "../../catalog/infrastructure/mysql/ProductRepository";
import { CompanyResponseDTO } from "../../company/dto/CompanyResponseDTO";
import { CategoryResponseDTO } from "../../catalog/dto/CategoryResponseDTO";
import { ProductResponseDTO } from "../../catalog/dto/ProductResponseDTO";
import { StorefrontConfigRepository } from "../infrastructure/mysql/StorefrontConfigRepository";
import { StorefrontConfigResponseDTO } from "../dto/StorefrontConfigResponseDTO";
import { AppDataSource } from "../../../shared/infrastructure/configuration/database";
import { TenantConfig } from "../../../shared/infrastructure/mysql/entities/TenantConfig";

export interface StorefrontResponse {
    company: CompanyResponseDTO | null;
    categories: CategoryResponseDTO[];
    featuredProducts: ProductResponseDTO[];
    config: StorefrontConfigResponseDTO | null;
}

export class StorefrontService {
    constructor(
        private companyRepo: CompanyRepository,
        private categoryRepo: CategoryRepository,
        private productRepo: ProductRepository,
        private configRepo: StorefrontConfigRepository
    ) { }

    async getStorefrontData(tenantId: number): Promise<StorefrontResponse> {
        const tenantConfigRepo = AppDataSource.getRepository(TenantConfig);
        const [companyResponse, categories, productsResponse, configResponse, tenantConfig] = await Promise.all([
            this.companyRepo.findAll(tenantId, { limit: 1 }),
            this.categoryRepo.findAll(tenantId, { limit: 100 }),
            this.productRepo.findAll(tenantId, { limit: 20 }),
            this.configRepo.findAll(tenantId, { limit: 1 }),
            tenantConfigRepo.findOne({ where: { id: tenantId } })
        ]);

        const companyData = companyResponse.data[0] || null;
        if (companyData && tenantConfig) {
            companyData.paymentEnabled = tenantConfig.paymentEnabled;
        }

        return {
            company: companyData,
            categories: categories.data,
            featuredProducts: productsResponse.data,
            config: configResponse.data[0] || null
        };
    }

    async updateStorefrontConfig(tenantId: number, configData: any): Promise<StorefrontConfigResponseDTO> {
        const existingResponse = await this.configRepo.findAll(tenantId, { limit: 1 });
        const existingConfig = existingResponse.data[0];

        if (existingConfig) {
            await this.configRepo.update(tenantId, existingConfig.id, configData);
            return (await this.configRepo.findById(tenantId, existingConfig.id))!;
        } else {
            return await this.configRepo.create(tenantId, configData);
        }
    }
}