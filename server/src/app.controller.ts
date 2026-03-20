import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  /** Корень API: GET /api (при глобальном префиксе `api`) */
  @Get()
  root() {
    return {
      name: 'calendar-api',
      tasks: '/api/tasks',
      hint: 'GET /api/tasks?from=YYYY-MM-DD&to=YYYY-MM-DD',
    };
  }
}
