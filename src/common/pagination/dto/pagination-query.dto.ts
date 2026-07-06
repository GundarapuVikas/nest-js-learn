// import { Type } from 'class-transformer';
import { IsOptional, IsPositive } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @IsPositive()
  //   @Type(() => Number) // No need, since we have enabled implicit conversion in main.ts, so no need to explicity use type transformations in dto Type(()=>Number) , implicitly is done.
  limit: number = 10; // number of items to return per page

  @IsOptional()
  @IsPositive()
  //   @Type(() => Number)
  page: number = 1; // current page number
}
