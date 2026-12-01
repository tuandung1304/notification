import { Body, Controller, Post } from '@nestjs/common';

import { NotificationPayloadDto } from './notification.schema.js';
import { NotificationService } from './notification.service.js';

@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('notify')
  async notify(@Body() payload: NotificationPayloadDto) {
    await this.notificationService.handle(payload);
  }
}
