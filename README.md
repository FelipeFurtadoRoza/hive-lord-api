# Hive Lord API

## Quick Start (Local Development)

The preferred local setup emulates AWS Lambda using **Serverless Offline**. Ensure you have Node.js (v18+) and your `.env` configured for the MySQL database.

```bash
npm install

npm run offline
```
*The API will be available at `http://localhost:3000/dev/`.*

## Database Management (TypeORM)

Database schema is managed through TypeORM migrations.

```bash
npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:run -d src/shared/infrastructure/configuration/database.ts

npx typeorm migration:create src/shared/infrastructure/mysql/migrations/MigrationName
```

## Observability (Docker)

To launch the observability suite (Redis, Grafana, Loki/Promtail) and map the ports:

```bash
npm run docker:observability:up
```

To shut down and wipe the containers when you're done:

```bash
npm run docker:observability:down
```

To monitor the logs emitted by the Observability containers:

```bash
npm run docker:observability:logs
```

*Access Grafana at `http://localhost:3001` (admin/admin).*

## Testing & Code Quality

```bash
npm run test

npm run dep-check
```

## Code Generation

To create a new module, use the built-in generator script. It scaffolds the necessary DDD layers and Serverless routing.

```bash
npm run create:module ModuleName
```

## Environment Variables & Security (AWS SSM)

For **local development**, duplicate the `.env.example` file and rename it to `.env`:
```bash
cp .env.example .env
```
Fill in your local MySQL credentials. The `.env` file is git-ignored and safe.

For **production (AWS)**, we do NOT use `.env` files. The `serverless.yml` is configured to fetch credentials natively from the **AWS Systems Manager (SSM) Parameter Store**. 

To seed these credentials into the AWS Cloud for the first time, an administrator must run (requires AWS CLI):
```bash
# MySQL
aws ssm put-parameter --name "/hive-lord-api/dev/DB_HOST" --value "seu_rds_host" --type "SecureString" --overwrite
aws ssm put-parameter --name "/hive-lord-api/dev/DB_PORT" --value "3306" --type "String" --overwrite
aws ssm put-parameter --name "/hive-lord-api/dev/DB_USER" --value "seu_admin" --type "SecureString" --overwrite
aws ssm put-parameter --name "/hive-lord-api/dev/DB_PASSWORD" --value "sua_senha" --type "SecureString" --overwrite
aws ssm put-parameter --name "/hive-lord-api/dev/DB_NAME" --value "hivelord" --type "String" --overwrite

# Redis (Upstash)
aws ssm put-parameter --name "/hive-lord-api/dev/REDIS_URL" --value "rediss://default:sua_upstash_senha@seu_upstash_host:6379" --type "SecureString" --overwrite
```

## Deployment (AWS Lambda)

To deploy the Serverless application to AWS:

```bash
npm run build
npm run deploy:dev
```

## Database Migrations (AWS RDS & Local)

You can run pending migrations automatically using NPM commands:

```bash
npm run migration:run

npm run migration:run:prod
```

To drop the schema and recreate the database from scratch (Careful - Local Only!):

```bash
npx typeorm-ts-node-commonjs schema:drop -d src/shared/infrastructure/configuration/database.ts
npm run migration:run
```