import { APIGatewayRequestAuthorizerEvent, APIGatewayAuthorizerResult } from "aws-lambda";
import { Logger } from "../../shared/core/Logger";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { TenantConfig } from "../../shared/infrastructure/mysql/entities/TenantConfig";

export const handler = async (
    event: APIGatewayRequestAuthorizerEvent
): Promise<APIGatewayAuthorizerResult> => {
    try {
        const origin = event.headers?.Origin || event.headers?.origin || event.headers?.Host || event.headers?.host || "";
        Logger.info({ origin }, "Validating incoming read request origin against Tenant Configs");

        let domainToSearch = origin.replace(/^https?:\/\//, '').split(':')[0].toLowerCase();
        let tenantId: number | null = null;

        if (domainToSearch) {
            const AppDataSource = await initializeDatabase();
            const tenantRepo = AppDataSource.getRepository(TenantConfig);

            if (process.env.IS_OFFLINE === 'true' && (domainToSearch === 'localhost' || domainToSearch === '127.0.0.1')) {
                const t = await tenantRepo.findOne({ where: { subdomain: 'localhost', isActive: true } });
                if (t) tenantId = t.id;
            } else {
                const t = await tenantRepo.findOne({
                    where: [
                        { customDomain: domainToSearch, isActive: true },
                        { subdomain: domainToSearch, isActive: true }
                    ]
                });
                if (t) tenantId = t.id;
            }
        }

        const apiArnPrefix = event.methodArn.split('/').slice(0, 2).join('/');
        const wildcardResource = `${apiArnPrefix}/*/*`;

        if (!tenantId) {
            Logger.warn({ origin, domainToSearch }, "Access Denied by Domain Authorizer: Tenant not found or inactive.");
            return generatePolicy("anonymous", "Deny", wildcardResource);
        }

        Logger.info({ tenantId, domainToSearch }, "Tenant successfully authenticated.");
        return generatePolicy("anonymous", "Allow", wildcardResource, tenantId);

    } catch (err: any) {
        Logger.error(err, "Domain Authorizer evaluation failed");

        const apiArnPrefix = event.methodArn ? event.methodArn.split('/').slice(0, 2).join('/') : "*";
        const wildcardResource = apiArnPrefix !== "*" ? `${apiArnPrefix}/*/*` : "*";

        return generatePolicy("anonymous", "Deny", wildcardResource);
    }
};

const generatePolicy = (
    principalId: string,
    effect: "Allow" | "Deny",
    resource: string,
    tenantId?: number
): APIGatewayAuthorizerResult => {
    return {
        principalId,
        policyDocument: {
            Version: "2012-10-17",
            Statement: [
                {
                    Action: "execute-api:Invoke",
                    Effect: effect,
                    Resource: resource,
                },
            ],
        },
        context: tenantId ? { tenantId } : undefined,
    };
};