import { IMapper } from "../../../../../shared/core/IMapper";
import { Company } from "../entities/Company";
import { CompanyResponseDTO } from "../../../dto/CompanyResponseDTO";

export class CompanyMapper implements IMapper<Company, CompanyResponseDTO> {
    toDTO(entity: Company): CompanyResponseDTO {
        return {
            id: entity.id,
            aboutUs: entity.aboutUs,
            email: entity.email,
            phone: entity.phone,
            whatsapp: entity.whatsapp,
            instagram: entity.instagram,
            facebook: entity.facebook,
            linkedin: entity.linkedin,
            heroBackgroundImage: entity.heroBackgroundImage,
            heroBackgroundColor: entity.heroBackgroundColor,
        };
    }
}