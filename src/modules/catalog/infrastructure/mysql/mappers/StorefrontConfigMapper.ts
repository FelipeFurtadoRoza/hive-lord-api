import { StorefrontConfigResponseDTO } from "../../../dto/StorefrontConfigResponseDTO";
import { StorefrontConfig } from "../entities/StorefrontConfig";
import { IMapper } from "../../../../../shared/core/IMapper";

export class StorefrontConfigMapper implements IMapper<StorefrontConfig, StorefrontConfigResponseDTO> {
    toDTO(entity: StorefrontConfig): StorefrontConfigResponseDTO {
        return {
            id: entity.id,
            tenantId: entity.tenantId,
            headerTitle: entity.headerTitle,
            footerText: entity.footerText,
            homeConfig: entity.homeConfig,
            aboutConfig: entity.aboutConfig,
            productsConfig: entity.productsConfig,
            activeLanguages: entity.activeLanguages,
            translations: entity.translations,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt,
        };
    }

    toPersistence(dto: Partial<StorefrontConfigResponseDTO>): Partial<StorefrontConfig> {
        const config = new StorefrontConfig();
        if (dto.id) config.id = dto.id;
        if (dto.tenantId) config.tenantId = dto.tenantId;
        if (dto.headerTitle !== undefined) config.headerTitle = dto.headerTitle;
        if (dto.footerText !== undefined) config.footerText = dto.footerText;
        if (dto.homeConfig !== undefined) config.homeConfig = dto.homeConfig;
        if (dto.aboutConfig !== undefined) config.aboutConfig = dto.aboutConfig;
        if (dto.productsConfig !== undefined) config.productsConfig = dto.productsConfig;
        if (dto.activeLanguages !== undefined) config.activeLanguages = dto.activeLanguages;
        if (dto.translations !== undefined) config.translations = dto.translations;
        return config;
    }
}