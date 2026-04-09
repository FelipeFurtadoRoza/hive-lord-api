import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Product } from "./Product";

@Entity("categories")
export class Category {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @Column({ name: "name", length: 100 })
  name!: string;

  @Column({ length: 100, nullable: true })
  icon?: string;

  @Column({ name: "description", type: "text", nullable: true })
  description?: string;

  @OneToMany(() => Product, (product) => product.category)
  products!: Promise<Product[]>;
}