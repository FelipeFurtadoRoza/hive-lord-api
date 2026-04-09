import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class ProcessPaymentDTO {
    @IsNumber()
    @IsNotEmpty()
    orderId!: number;

    @IsString()
    @IsNotEmpty()
    paymentMethodId!: string;

    @IsString()
    @IsNotEmpty()
    token!: string;

    @IsOptional()
    @IsString()
    issuerId?: string;

    @IsNumber()
    @IsNotEmpty()
    installments!: number;

    @IsString()
    @IsNotEmpty()
    payerEmail!: string;

    @IsOptional()
    payerIdentification?: {
        type: string;
        number: string;
    };
}