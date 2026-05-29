import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { ReviewCyclesModule } from './review-cycles/review-cycles.module';
import { EmployeesModule } from './employees/employees.module';
import { AssessmentsModule } from './assessments/assessments.module';
import { SuccessionPlansModule } from './succession-plans/succession-plans.module';
import { DashboardsModule } from './dashboards/dashboards.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: false,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    }),
    AuthModule,
    OrganizationsModule,
    ReviewCyclesModule,
    EmployeesModule,
    AssessmentsModule,
    SuccessionPlansModule,
    DashboardsModule,
    AuditLogsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
