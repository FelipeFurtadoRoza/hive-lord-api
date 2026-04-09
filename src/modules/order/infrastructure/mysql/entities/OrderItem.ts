import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { OrderEntity } from "./Order";
import { Product } from "../../../../catalog/infrastructure/mysql/entities/Product";
import { NumericTransformer } from "../../../../../shared/core/NumericTransformer";

@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @Column({ name: "order_id" })
  orderId!: number;

  @Column({ name: "product_id" })
  productId!: number;

  @Column({ name: "quantity" })
  quantity!: number;

  @Column({
    name: "unit_price",
    type: "decimal",
    precision: 10,
    scale: 2,
    transformer: new NumericTransformer(),
  })
  unitPrice!: number;

  @ManyToOne(() => OrderEntity, (order) => order.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "order_id" })
  order!: Promise<OrderEntity>;

  @ManyToOne(() => Product)
  @JoinColumn({ name: "product_id" })
  product!: Promise<Product>;
}