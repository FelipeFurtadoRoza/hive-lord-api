import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { LambdaUtils } from '../../shared/infrastructure/lambda/LambdaUtils';
import { validateOrReject } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { errorHandler } from '../../shared/core/errors/errorHandler';
import { ReportsService } from '../../modules/reports/application/ReportsService';
import { ReportsRepository } from '../../modules/reports/infrastructure/mysql/ReportsRepository';
import { GenerateBIDTO } from '../../modules/reports/domain/dtos/GenerateBIDTO';
import { AppError } from '../../shared/core/errors/AppError';
import { ErrorCode } from '../../shared/core/errors/ErrorCodes';
import { initializeDatabase } from '../../shared/infrastructure/configuration/database';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const tenantId = LambdaUtils.getTenantId(event);
        if (!tenantId) {
            throw new AppError('Tenant Configuration Missing', 403, undefined, ErrorCode.UNAUTHORIZED);
        }

        const dataSource = await initializeDatabase();
        const reportsService = new ReportsService(new ReportsRepository(dataSource));

        const body = event.body ? JSON.parse(event.body) : {};
        const dto = plainToInstance(GenerateBIDTO, body);
        await validateOrReject(dto);

        const jsonReport = await reportsService.generateBIReport(tenantId, dto);

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': '*',
            },
            body: JSON.stringify(jsonReport)
        };
    } catch (error) {
        return errorHandler(error);
    }
};