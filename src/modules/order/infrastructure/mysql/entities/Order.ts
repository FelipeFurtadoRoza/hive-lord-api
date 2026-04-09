import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { OrderItem } from "./OrderItem";
import { NumericTransformer } from "../../../../../shared/core/NumericTransformer";

@Entity("orders")
export class OrderEntity {
  @PrimaryGeneratedColumn("increment")
  id!: number;

  @Column({ name: "tenant_id" })
  tenantId!: number;

  @CreateDateColumn({ name: "order_date" })
  orderDate!: Date;

  @Column({ name: "customer_name", length: 200 })
  customerName!: string;

  @Column({ name: "customer_phone", length: 50, nullable: true })
  customerPhone?: string;

  @Column({ name: "customer_email", length: 200, nullable: true })
  customerEmail?: string;

  @Column({ name: "customer_address", type: "text", nullable: true })
  customerAddress?: string;

  @Column({
    name: "total_amount",
    type: "decimal",
    precision: 10,
    scale: 2,
    transformer: new NumericTransformer(),
  })
  totalAmount!: number;

  @Column({ length: 50, default: "Pendente" })
  status!: string;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: ["insert", "update", "remove"],
  })
  items!: OrderItem[];
}