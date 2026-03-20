import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  /** API root: GET /api (global prefix `api`) */
  @Get()
  root() {
    return {
      name: 'calendar-api',
      tasks: '/api/tasks',
      holidays: '/api/holidays/:year?country=XX',
      hint: 'GET /api/tasks?from=YYYY-MM-DD&to=YYYY-MM-DD',
    };
  }
}
