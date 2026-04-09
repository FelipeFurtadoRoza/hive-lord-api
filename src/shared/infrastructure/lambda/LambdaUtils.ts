import { APIGatewayProxyEvent } from "aws-lambda";

export class LambdaUtils {
    static getTenantId(event: APIGatewayProxyEvent): number {
        const authorizer = event.requestContext?.authorizer;

        let tenantId = authorizer?.tenantId || authorizer?.lambda?.tenantId;

        if (!tenantId) {
            if (process.env.IS_OFFLINE === 'true') {
                tenantId = event.headers?.['x-test-tenant-id'] || 1;
            } else {
                throw new Error("Unauthorized: Tenant ID is missing from Authorizer Context.");
            }
        }

        return Number(tenantId);
    }
}