import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '../common/rate-limit.guard.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService, PriceAdvisorResult } from './ai.service.js';
import { PriceAdvisorDto } from './dto/price-advisor.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('price-advisor')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async priceAdvisor(
    @Body() dto: PriceAdvisorDto,
  ): Promise<PriceAdvisorResult> {
    return this.aiService.getPriceAdvice(dto);
  }
}