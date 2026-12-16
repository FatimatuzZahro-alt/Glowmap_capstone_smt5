import { Controller, Get, Query } from '@nestjs/common';
import { RoutinesService } from './routines.service.js';
import { RoutineQueryDto } from './dto/routine-query.dto.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';

@Controller('routines')
export class RoutinesController {
    constructor(private readonly routinesService: RoutinesService) {}

    // GET /routines            -> pagi dan malam
    // GET /routines?period=morning -> hanya pagi
    @Get()
    getRoutine(@CurrentUserId() userId: string, @Query() query: RoutineQueryDto) {
        return this.routinesService.getRoutine(userId, query.period);
    }
}