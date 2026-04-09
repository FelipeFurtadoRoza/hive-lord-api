import { IsString, IsNotEmpty } from 'class-validator';

export class CreateReportsRequestDTO {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
