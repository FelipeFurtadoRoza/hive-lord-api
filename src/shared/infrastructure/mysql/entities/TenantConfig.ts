import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("tenant_config")
export class TenantConfig {
    @PrimaryGeneratedColumn("increment")
    id!: number;

    @Column({ name: "subdomain", length: 100, nullable: true, unique: true })
    subdomain?: string;

    @Column({ name: "custom_domain", length: 200, nullable: true, unique: true })
    customDomain?: string;

    @Column({ name: "company_name", length: 255 })
    companyName!: string;

    @Column({ name: "is_active", default: true })
    isActive!: boolean;

    @Column({ name: "payment_enabled", default: false })
    paymentEnabled!: boolean;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt!: Date;
}