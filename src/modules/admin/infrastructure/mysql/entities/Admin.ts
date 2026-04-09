import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("admins")
export class AdminEntity {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @Column({ length: 80, unique: true })
  username!: string;

  @Column({ name: "password_hash", length: 200 })
  passwordHash!: string;
}