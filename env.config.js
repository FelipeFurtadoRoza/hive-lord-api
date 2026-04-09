module.exports = async ({ options, resolveVariable }) => {
    const stage = options.stage || "local";

    if (stage === "local") {
        return {
            DB_HOST: process.env.DB_HOST || "localhost",
            DB_PORT: process.env.DB_PORT || "3306",
            DB_USER: process.env.DB_USER || "root",
            DB_PASSWORD: process.env.DB_PASSWORD || "",
            DB_NAME: process.env.DB_NAME || "hivelord",
            REDIS_URL: process.env.REDIS_URL || "redis://:local_redis_pass@localhost:6379",
            SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
            SMTP_PORT: process.env.SMTP_PORT || "587",
            SMTP_USER: process.env.SMTP_USER || "your-email@gmail.com",
            SMTP_PASS: process.env.SMTP_PASS || "your-app-password",
            SMTP_FROM: process.env.SMTP_FROM || "\"Hive Lord API\" <your-email@gmail.com>",
            ALLOWED_DOMAINS: process.env.ALLOWED_DOMAINS || "localhost, 127.0.0.1",
            API_KEY: process.env.API_KEY || "hive-lord-local-key-123456789",
            S3_BUCKET_NAME: process.env.S3_BUCKET_NAME || ""
        };
    }

    return {
        DB_HOST: `\${ssm:/hive-lord-api/${stage}/DB_HOST}`,
        DB_PORT: `\${ssm:/hive-lord-api/${stage}/DB_PORT}`,
        DB_USER: `\${ssm:/hive-lord-api/${stage}/DB_USER}`,
        DB_PASSWORD: `\${ssm:/hive-lord-api/${stage}/DB_PASSWORD}`,
        DB_NAME: `\${ssm:/hive-lord-api/${stage}/DB_NAME}`,
        REDIS_URL: `\${ssm:/hive-lord-api/${stage}/REDIS_URL}`,
        SMTP_HOST: `\${ssm:/hive-lord-api/${stage}/SMTP_HOST}`,
        SMTP_PORT: `\${ssm:/hive-lord-api/${stage}/SMTP_PORT}`,
        SMTP_USER: `\${ssm:/hive-lord-api/${stage}/SMTP_USER}`,
        SMTP_PASS: `\${ssm:/hive-lord-api/${stage}/SMTP_PASS}`,
        SMTP_FROM: `\${ssm:/hive-lord-api/${stage}/SMTP_FROM}`,
        ALLOWED_DOMAINS: `\${ssm:/hive-lord-api/${stage}/ALLOWED_DOMAINS}`,
        API_KEY: `\${ssm:/hive-lord-api/${stage}/API_KEY}`,
        S3_BUCKET_NAME: `\${ssm:/hive-lord-api/${stage}/S3_BUCKET_NAME}`
    };
};