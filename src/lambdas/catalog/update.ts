import { ErrorCode } from "../../shared/core/errors/ErrorCodes";
import { LambdaUtils } from "../../shared/infrastructure/lambda/LambdaUtils";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorHandler } from "../../shared/core/errors/errorHandler";
import { AppError } from "../../shared/core/errors/AppError";
import { ProductService } from "../../modules/catalog/application/ProductService";
import { ProductRepository } from "../../modules/catalog/infrastructure/mysql/ProductRepository";
import { initializeDatabase } from "../../shared/infrastructure/configuration/database";
import { CreateProductRequestDTO } from "../../modules/catalog/dto/CreateProductRequestDTO";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { Logger } from "../../shared/core/Logger";

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  try {
    const tenantId = LambdaUtils.getTenantId(event);
    const dataSource = await initializeDatabase();
    const service = new ProductService(new ProductRepository(dataSource));

    const id = event.pathParameters?.id;
    if (!id)
      throw new AppError("ID required", 400, undefined, ErrorCode.INVALID_ID);

    const existing = await service.getById(tenantId, id);
    if (!existing)
      throw new AppError("Product not found", 404, undefined, ErrorCode.NOT_FOUND);

    const data = JSON.parse(event.body || "{}");
    const dto = plainToInstance(CreateProductRequestDTO, data);

    const errors = await validate(dto, { skipMissingProperties: true });
    if (errors.length > 0) {
      Logger.warn(
        { errors },
        "Validation failed for Update Product configuration",
      );
      throw new AppError("Validation failed", 400, errors, ErrorCode.VALIDATION_FAILED);
    }

    if (dto.imageUrl && dto.imageUrl.startsWith("data:image")) {
      const s3Service = new (require("../../shared/infrastructure/storage/S3StorageService")).S3StorageService();
      dto.imageUrl = await s3Service.uploadBase64Image(dto.imageUrl, "products");
    }

    await service.update(tenantId, id, dto);
    Logger.info({ productId: id }, "Product updated successfully");

    return { statusCode: 204, body: "" };
  } catch (error: any) {
    return errorHandler(error);
  }
};