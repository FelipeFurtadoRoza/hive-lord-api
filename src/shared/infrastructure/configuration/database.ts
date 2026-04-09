import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });
import { DataSource } from "typeorm";
import { AdminEntity } from "../../../modules/admin/infrastructure/mysql/entities/Admin";
import { Company } from "../../../modules/company/infrastructure/mysql/entities/Company";
import { UserEntity } from "../../../modules/user/infrastructure/mysql/entities/User";
import { OrderEntity } from "../../../modules/order/infrastructure/mysql/entities/Order";
import { OrderItem } from "../../../modules/order/infrastructure/mysql/entities/OrderItem";
import { Product } from "../../../modules/catalog/infrastructure/mysql/entities/Product";
import { Category } from "../../../modules/catalog/infrastructure/mysql/entities/Category";
import { TenantConfig } from "../mysql/entities/TenantConfig";
import { StorefrontConfig } from "../../../modules/catalog/infrastructure/mysql/entities/StorefrontConfig";
import { PaymentTransaction } from "../../../modules/order/infrastructure/mysql/entities/PaymentTransaction";

export const AppDataSource = new DataSource({
  type: "mysql",
  connectorPackage: "mysql2",
  driver: require("mysql2"),
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306", 10),
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME || "hivelord",
  synchronize: false,
  logging: false,
  entities: [
    UserEntity,
    AdminEntity,
    Company,
    OrderEntity,
    OrderItem,
    Product,
    Category,
    TenantConfig,
    StorefrontConfig,
    PaymentTransaction
  ],
  migrations: [__dirname + "/../mysql/migrations/*.{ts,js}"],
  migrationsTableName: "migrations_history",
  subscribers: [],
});

let isInitialized = false;

export const initializeDatabase = async () => {
  if (!isInitialized) {
    await AppDataSource.initialize();
    isInitialized = true;
  }
  return AppDataSource;
};