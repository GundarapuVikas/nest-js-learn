import {
  IsDate,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateProfileDto {
  @IsString({ message: 'First name must be a string value' })
  @IsOptional()
  @MinLength(3, { message: 'First name must be at least 3 characters long' })
  @MaxLength(100)
  firstName?: string;

  @IsString({ message: 'Last name must be a string value' })
  @IsOptional()
  @MinLength(3, { message: 'Last name must be at least 3 characters long' })
  @MaxLength(100)
  lastName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  gender?: string;

  @IsOptional()
  @IsDate()
  dateOfBirth?: Date;

  @IsString()
  @IsOptional()
  bio?: string;
}
