import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

const yearMsg = 'Year must be between 1950 and 2100';

export class GetHolidaysParamsDto {
  @Type(() => Number)
  @IsInt({ message: yearMsg })
  @Min(1950, { message: yearMsg })
  @Max(2100, { message: yearMsg })
  year: number;
}
