import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService, PriceAdvisorResult } from './ai.service';
import { PriceAdvisorDto } from './dto/price-advisor.dto';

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