import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches } from 'class-validator';

/**
 * `country` omitted → validated as absent; controller defaults to `US`.
 * (class-transformer does not run @Transform for missing keys, so required+Transform never defaulted.)
 */
export class GetHolidaysQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null) return undefined;
    const s = String(value).trim().toUpperCase();
    return s === '' ? undefined : s;
  })
  @IsString()
  @Matches(/^[A-Z]{2}$/, {
    message: 'Invalid country: use ISO 3166-1 alpha-2 (e.g. ES, UA)',
  })
  country?: string;
}
