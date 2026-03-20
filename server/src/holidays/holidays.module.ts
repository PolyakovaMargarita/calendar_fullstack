import { Module } from '@nestjs/common';
import { HolidaysController } from './holidays.controller';
import { HolidaysService } from './holidays.service';
import { NagerPublicHolidayProvider } from './providers/nager-public-holiday.provider';
import { HOLIDAY_PROVIDER } from './tokens/holiday-provider.token';

@Module({
  controllers: [HolidaysController],
  providers: [
    HolidaysService,
    NagerPublicHolidayProvider,
    {
      provide: HOLIDAY_PROVIDER,
      useExisting: NagerPublicHolidayProvider,
    },
  ],
})
export class HolidaysModule {}
