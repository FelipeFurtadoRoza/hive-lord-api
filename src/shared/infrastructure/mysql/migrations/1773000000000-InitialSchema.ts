import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1773000000000 implements MigrationInterface {
    name = "InitialSchema1773000000000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`tenant_config\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`subdomain\` varchar(100) NULL,
                \`custom_domain\` varchar(200) NULL,
                \`company_name\` varchar(255) NOT NULL,
                \`is_active\` tinyint NOT NULL DEFAULT 1,
                \`payment_enabled\` tinyint NOT NULL DEFAULT 0,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                UNIQUE INDEX \`IDX_tenant_subdomain\` (\`subdomain\`),
                UNIQUE INDEX \`IDX_tenant_custom_domain\` (\`custom_domain\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`users\` (
                \`id\` varchar(36) NOT NULL,
                \`tenant_id\` int NOT NULL,
                \`name\` varchar(255) NOT NULL,
                \`email\` varchar(255) NOT NULL,
                \`password\` varchar(255) NOT NULL,
                \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                UNIQUE INDEX \`IDX_user_email\` (\`email\`),
                INDEX \`IDX_user_tenant\` (\`tenant_id\`),
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`FK_users_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`admins\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`username\` varchar(80) NOT NULL,
                \`password_hash\` varchar(200) NOT NULL,
                UNIQUE INDEX \`IDX_admin_username\` (\`username\`),
                INDEX \`IDX_admin_tenant\` (\`tenant_id\`),
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`FK_admins_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`company_info\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`about_us\` text NULL,
                \`email\` varchar(200) NULL,
                \`phone\` varchar(50) NULL,
                \`whatsapp\` varchar(50) NULL,
                \`instagram\` varchar(200) NULL,
                \`facebook\` varchar(200) NULL,
                \`linkedin\` varchar(200) NULL,
                \`hero_background_image\` varchar(500) NULL,
                \`hero_background_color\` varchar(20) NULL,
                INDEX \`IDX_company_info_tenant\` (\`tenant_id\`),
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`FK_company_info_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`categories\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`name\` varchar(100) NOT NULL,
                \`icon\` varchar(100) NULL,
                \`description\` text NULL,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                INDEX \`IDX_categories_tenant\` (\`tenant_id\`),
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`FK_categories_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`products\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`name\` varchar(200) NOT NULL,
                \`short_description\` varchar(500) NULL,
                \`full_description\` text NULL,
                \`price\` decimal(10,2) NOT NULL,
                \`category_id\` int NOT NULL,
                \`image_url\` varchar(500) NULL,
                \`is_active\` tinyint NOT NULL DEFAULT 1,
                \`minimum_quantity\` int NOT NULL DEFAULT 1,
                \`ready_stock\` int NOT NULL DEFAULT 0,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                PRIMARY KEY (\`id\`),
                INDEX \`IDX_products_name\` (\`name\`),
                INDEX \`IDX_products_tenant\` (\`tenant_id\`),
                CONSTRAINT \`FK_products_category\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE CASCADE,
                CONSTRAINT \`FK_products_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`orders\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`order_date\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`customer_name\` varchar(200) NOT NULL,
                \`customer_phone\` varchar(50) NULL,
                \`customer_email\` varchar(200) NULL,
                \`customer_address\` text NULL,
                \`total_amount\` decimal(10,2) NOT NULL,
                \`status\` varchar(50) NOT NULL DEFAULT 'Pendente',
                PRIMARY KEY (\`id\`),
                INDEX \`IDX_orders_customer_email\` (\`customer_email\`),
                INDEX \`IDX_orders_status\` (\`status\`),
                INDEX \`IDX_orders_tenant\` (\`tenant_id\`),
                CONSTRAINT \`FK_orders_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`order_items\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`order_id\` int NOT NULL,
                \`product_id\` int NOT NULL,
                \`quantity\` int NOT NULL,
                \`unit_price\` decimal(10,2) NOT NULL,
                PRIMARY KEY (\`id\`),
                INDEX \`IDX_order_items_tenant\` (\`tenant_id\`),
                CONSTRAINT \`FK_order_items_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\`(\`id\`) ON DELETE CASCADE,
                CONSTRAINT \`FK_order_items_product\` FOREIGN KEY (\`product_id\`) REFERENCES \`products\`(\`id\`) ON DELETE CASCADE,
                CONSTRAINT \`FK_order_items_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`storefront_config\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`header_title\` varchar(100) NULL,
                \`footer_text\` varchar(255) NULL,
                \`home_config\` json NULL,
                \`about_config\` json NULL,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                UNIQUE INDEX \`IDX_storefront_tenant\` (\`tenant_id\`),
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`FK_storefront_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);

        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS \`payment_transactions\` (
                \`id\` int NOT NULL AUTO_INCREMENT,
                \`tenant_id\` int NOT NULL,
                \`order_id\` int NOT NULL,
                \`transaction_id_mp\` varchar(200) NULL,
                \`status\` varchar(50) NOT NULL DEFAULT 'pending',
                \`amount\` decimal(10,2) NOT NULL,
                \`payment_method\` varchar(100) NULL,
                \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                PRIMARY KEY (\`id\`),
                UNIQUE INDEX \`IDX_payment_order\` (\`order_id\`),
                INDEX \`IDX_payment_tenant\` (\`tenant_id\`),
                CONSTRAINT \`FK_payment_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\`(\`id\`) ON DELETE RESTRICT,
                CONSTRAINT \`FK_payment_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenant_config\`(\`id\`) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`payment_transactions\``);
        await queryRunner.query(`DROP TABLE \`storefront_config\``);
        await queryRunner.query(`DROP TABLE \`order_items\``);
        await queryRunner.query(`DROP TABLE \`orders\``);
        await queryRunner.query(`DROP TABLE \`products\``);
        await queryRunner.query(`DROP TABLE \`categories\``);
        await queryRunner.query(`DROP TABLE \`company_info\``);
        await queryRunner.query(`DROP TABLE \`admins\``);
        await queryRunner.query(`DROP TABLE \`users\``);
        await queryRunner.query(`DROP TABLE \`tenant_config\``);
    }
}