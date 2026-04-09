import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("storefront_config")
export class StorefrontConfig {
    @PrimaryGeneratedColumn("increment")
    id!: number;

    @Column({ name: "tenant_id", unique: true })
    tenantId!: number;

    @Column({ name: "header_title", length: 100, nullable: true })
    headerTitle?: string;

    @Column({ name: "footer_text", length: 255, nullable: true })
    footerText?: string;

    @Column({ name: "home_config", type: "json", nullable: true })
    homeConfig?: any;

    @Column({ name: "about_config", type: "json", nullable: true })
    aboutConfig?: any;

    @Column({ name: "products_config", type: "json", nullable: true })
    productsConfig?: any;

    @Column({ name: "active_languages", type: "json", nullable: true })
    activeLanguages?: string[];

    @Column({ type: "json", nullable: true })
    translations?: any;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}