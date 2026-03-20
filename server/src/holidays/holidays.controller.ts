import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetHolidaysParamsDto } from './dto/get-holidays-params.dto';
import { GetHolidaysQueryDto } from './dto/get-holidays-query.dto';
import { HolidaysService } from './holidays.service';

@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  /**
   * GET /api/holidays/:year?country=ES
   * Nager.Date public holidays for one country (default US).
   */
  @Get(':year')
  getByYear(
    @Param() params: GetHolidaysParamsDto,
    @Query() query: GetHolidaysQueryDto,
  ) {
    return this.holidaysService.getByYear(params.year, query.country ?? 'US');
  }
}
