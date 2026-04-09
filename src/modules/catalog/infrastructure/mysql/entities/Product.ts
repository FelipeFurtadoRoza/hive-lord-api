import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Category } from "./Category";
import { NumericTransformer } from "../../../../../shared/core/NumericTransformer";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @Column({ name: "name", length: 200 })
  name!: string;

  @Column({ name: "short_description", length: 500, nullable: true })
  shortDescription?: string;

  @Column({ name: "full_description", type: "text", nullable: true })
  fullDescription?: string;

  @Column({
    name: "price",
    type: "decimal",
    precision: 10,
    scale: 2,
    transformer: new NumericTransformer(),
  })
  price!: number;

  @Column({ name: "category_id" })
  categoryId!: number;

  @Column({ name: "image_url", length: 500, nullable: true })
  imageUrl?: string;

  @Column({ name: "is_active", default: true })
  isActive!: boolean;

  @Column({ name: "minimum_quantity", default: 1 })
  minimumQuantity!: number;

  @Column({ name: "ready_stock", default: 0 })
  readyStock!: number;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: "category_id" })
  category!: Promise<Category>;
}