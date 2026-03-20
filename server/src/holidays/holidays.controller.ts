import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { HolidaysService } from './holidays.service';

@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  /**
   * GET /api/holidays/:year?country=ES
   * Nager.Date public holidays for one country (default US).
   */
  @Get(':year')
  async getByYear(
    @Param('year', new ParseIntPipe({ errorHttpStatusCode: 400 }))
    year: number,
    @Query('country') countryRaw?: string,
  ) {
    if (year < 2000 || year > 2100) {
      throw new BadRequestException('Year must be between 2000 and 2100');
    }
    const country = (countryRaw ?? 'US').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(country)) {
      throw new BadRequestException(
        'Invalid country: use ISO 3166-1 alpha-2 (e.g. ES, UA)',
      );
    }
    return this.holidaysService.getByYear(year, country);
  }
}
