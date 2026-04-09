import { MigrationInterface, QueryRunner } from "typeorm";
const bcrypt = require('bcryptjs');

export class InitialSeed1773000000001 implements MigrationInterface {
    name = 'InitialSeed1773000000001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        const hashAdmin = await bcrypt.hash('admin', 10);
        const hashUser = await bcrypt.hash('123456', 10);

        await queryRunner.query(
            `INSERT INTO \`tenant_config\` (\`subdomain\`, \`custom_domain\`, \`company_name\`, \`is_active\`) 
             VALUES ('localhost', NULL, 'CodeNeed Tenant Base', 1);`
        );

        await queryRunner.query(`
            SET @tenant_id = (SELECT \`id\` FROM \`tenant_config\` WHERE \`subdomain\` = 'localhost' LIMIT 1);
        `);

        await queryRunner.query(
            `INSERT INTO \`company_info\` (\`tenant_id\`, \`about_us\`, \`email\`, \`phone\`) 
             VALUES (@tenant_id, 'CodeNeed Oficial.', 'contato@codeneed.com.br', '(11) 99999-9999');`
        );

        await queryRunner.query(
            `INSERT INTO \`admins\` (\`tenant_id\`, \`username\`, \`password_hash\`) 
             VALUES (@tenant_id, 'admin', ?);`,
            [hashAdmin]
        );

        await queryRunner.query(
            `INSERT INTO \`users\` (\`tenant_id\`, \`id\`, \`name\`, \`email\`, \`password\`) 
             VALUES (@tenant_id, uuid(), 'Felipe Furtado Roza', 'felipe.roza@codeneed.com', ?);`,
            [hashUser]
        );

        await queryRunner.query(
            `INSERT INTO \`categories\` (\`tenant_id\`, \`name\`, \`description\`) 
             VALUES (@tenant_id, 'SaaS Systems', 'Software as a Service licensed by CodeNeed');`
        );

        await queryRunner.query(`
            SET @cat_id = (SELECT \`id\` FROM \`categories\` WHERE \`name\` = 'SaaS Systems' AND \`tenant_id\` = @tenant_id LIMIT 1);
        `);

        await queryRunner.query(
            `INSERT INTO \`products\` (\`tenant_id\`, \`name\`, \`short_description\`, \`full_description\`, \`price\`, \`ready_stock\`, \`image_url\`, \`category_id\`) 
             VALUES (@tenant_id, 'Hive Lord', 'SaaS', 'Serverless Cloud System', 25000.00, 999, 'https://codeneed.com/hivelord.png', @cat_id);`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM \`products\` WHERE \`name\` = 'Hive Lord'`);
        await queryRunner.query(`DELETE FROM \`categories\` WHERE \`name\` = 'SaaS Systems'`);
        await queryRunner.query(`DELETE FROM \`users\` WHERE \`email\` = 'felipe.roza@codeneed.com'`);
        await queryRunner.query(`DELETE FROM \`admins\` WHERE \`username\` = 'admin'`);
        await queryRunner.query(`DELETE FROM \`company_info\` WHERE \`email\` = 'contato@codeneed.com.br'`);
        await queryRunner.query(`DELETE FROM \`tenant_config\` WHERE \`subdomain\` = 'localhost'`);
    }
}