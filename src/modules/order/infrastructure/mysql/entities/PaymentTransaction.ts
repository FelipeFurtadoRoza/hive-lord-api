import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from "typeorm";
import { OrderEntity } from "../../../../../modules/order/infrastructure/mysql/entities/Order";
import { NumericTransformer } from "../../../../../shared/core/NumericTransformer";

@Entity("payment_transactions")
export class PaymentTransaction {
    @PrimaryGeneratedColumn("increment")
    id!: number;

    @Column({ name: "tenant_id" })
    tenantId!: number;

    @Column({ name: "order_id" })
    orderId!: number;

    @Column({ name: "transaction_id_mp", length: 150, unique: true })
    transactionIdMp!: string;

    @Column({ length: 50, default: "pending" })
    status!: string;

    @Column({
        type: "decimal",
        precision: 10,
        scale: 2,
        transformer: new NumericTransformer(),
    })
    amount!: number;

    @Column({ name: "payment_method", length: 50, nullable: true })
    paymentMethod?: string;

    @Column({ name: "customer_email", length: 150, nullable: true })
    customerEmail?: string;

    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date;

    @ManyToOne(() => OrderEntity, { onDelete: "CASCADE" })
    @JoinColumn({ name: "order_id" })
    order!: Promise<OrderEntity>;
}