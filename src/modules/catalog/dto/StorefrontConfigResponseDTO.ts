export interface StorefrontConfigResponseDTO {
    id: number;
    tenantId: number;
    headerTitle?: string;
    footerText?: string;
    homeConfig?: any;
    aboutConfig?: any;
    productsConfig?: any;
    activeLanguages?: string[];
    translations?: any;
    createdAt: Date;
    updatedAt: Date;
}