import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import type { Request } from 'express';

import { httpEventContext } from '../../messaging/event-context.js';
import { AlertsService } from '../alerts.service.js';
import { mapAlertmanagerPayload } from '../mappers/alertmanager.mapper.js';
import { AlertmanagerPayloadDto } from '../schemas/sources/alertmanager.schema.js';

@Controller('alerts')
export class AlertmanagerController {
  constructor(private readonly alerts: AlertsService) {}

  @Post('alertmanager')
  @HttpCode(HttpStatus.ACCEPTED)
  async receive(@Body() payload: AlertmanagerPayloadDto, @Req() req: Request) {
    await this.alerts.handle(
      mapAlertmanagerPayload(payload),
      httpEventContext(req, 'POST /alerts/alertmanager'),
    );
  }
}
