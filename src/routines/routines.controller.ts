import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { RoutinesService } from './routines.service.js';
import { RoutineQueryDto } from './dto/routine-query.dto.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('routines')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RoutinesController {
    constructor(private readonly routinesService: RoutinesService) {}

    // GET /routines            -> pagi dan malam
    // GET /routines?period=morning -> hanya pagi
    @Get()
    @RequirePermissions('routine.viwe.own')
    getRoutine(@CurrentUserId() userId: string, @Query() query: RoutineQueryDto) {
        return this.routinesService.getRoutine(userId, query.period);
    }
}