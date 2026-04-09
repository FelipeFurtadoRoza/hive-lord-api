import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("company_info")
export class Company {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @Column({ name: "about_us", type: "text", nullable: true })
  aboutUs?: string;

  @Column({ name: "email", length: 200, nullable: true })
  email?: string;

  @Column({ name: "phone", length: 50, nullable: true })
  phone?: string;

  @Column({ name: "whatsapp", length: 50, nullable: true })
  whatsapp?: string;

  @Column({ name: "instagram", length: 200, nullable: true })
  instagram?: string;

  @Column({ name: "facebook", length: 200, nullable: true })
  facebook?: string;

  @Column({ name: "linkedin", length: 200, nullable: true })
  linkedin?: string;

  @Column({ name: "hero_background_image", length: 500, nullable: true })
  heroBackgroundImage?: string;

  @Column({ name: "hero_background_color", length: 20, nullable: true })
  heroBackgroundColor?: string;
}