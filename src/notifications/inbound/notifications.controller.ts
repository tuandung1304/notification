import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import type { Request } from 'express';

import { httpEventContext } from '../../messaging/event-context.js';
import { NotificationsService } from '../notifications.service.js';
import { NotificationEventDto } from '../types/index.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async notify(@Body() event: NotificationEventDto, @Req() req: Request) {
    await this.notifications.handle(event, httpEventContext(req, 'POST /notifications'));
  }
}
