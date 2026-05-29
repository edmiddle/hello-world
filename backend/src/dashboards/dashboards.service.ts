import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from '../assessments/assessment.entity';
import { ReviewCycle, CycleStatus } from '../review-cycles/review-cycle.entity';
import { SuccessionPlan, SuccessorSlate, ReadinessCategory } from '../succession-plans/succession-plan.entity';
import { Employee } from '../employees/employee.entity';

@Injectable()
export class DashboardsService {
  constructor(
    @InjectRepository(Assessment) private assessRepo: Repository<Assessment>,
    @InjectRepository(ReviewCycle) private cycleRepo: Repository<ReviewCycle>,
    @InjectRepository(SuccessionPlan) private succRepo: Repository<SuccessionPlan>,
    @InjectRepository(SuccessorSlate) private slateRepo: Repository<SuccessorSlate>,
    @InjectRepository(Employee) private empRepo: Repository<Employee>,
  ) {}

  async getExecutiveDashboard(organizationId?: string) {
    const [cycles, successionPlans, employees] = await Promise.all([
      this.cycleRepo.find({ where: organizationId ? { organizationId } : {} }),
      this.succRepo.find({
        where: organizationId ? { organizationId } : {},
        relations: ['successorSlates'],
      }),
      this.empRepo.find({ where: { isActive: true } }),
    ]);

    const activeCycles = cycles.filter((c) =>
      [CycleStatus.IN_PROGRESS, CycleStatus.CALIBRATION, CycleStatus.AWAITING_APPROVAL].includes(c.status),
    );

    const criticalRoles = successionPlans.filter((sp) => sp.isCritical);
    const coveredRoles = criticalRoles.filter((sp) => sp.successorSlates.length > 0);

    const readyNow = await this.slateRepo.count({ where: { readiness: ReadinessCategory.READY_NOW } });
    const oneToTwo = await this.slateRepo.count({ where: { readiness: ReadinessCategory.ONE_TO_TWO_YEARS } });
    const threeToFive = await this.slateRepo.count({ where: { readiness: ReadinessCategory.THREE_TO_FIVE_YEARS } });

    const cycleCompletionStats = await Promise.all(
      activeCycles.map(async (cycle) => {
        const total = await this.assessRepo.count({ where: { cycleId: cycle.id } });
        const submitted = await this.assessRepo.count({ where: { cycleId: cycle.id, isDraft: false } });
        return {
          cycleId: cycle.id,
          cycleName: cycle.name,
          status: cycle.status,
          totalAssessments: total,
          submittedAssessments: submitted,
          completionRate: total > 0 ? Math.round((submitted / total) * 100) : 0,
          endDate: cycle.endDate,
        };
      }),
    );

    return {
      summary: {
        totalEmployees: employees.length,
        activeCycles: activeCycles.length,
        totalCriticalRoles: criticalRoles.length,
        coveredCriticalRoles: coveredRoles.length,
        successionCoverageRate:
          criticalRoles.length > 0
            ? Math.round((coveredRoles.length / criticalRoles.length) * 100)
            : 0,
      },
      benchStrength: {
        readyNow,
        oneToTwoYears: oneToTwo,
        threeToFiveYears: threeToFive,
        total: readyNow + oneToTwo + threeToFive,
      },
      cycleCompletion: cycleCompletionStats,
      cycleSummary: {
        draft: cycles.filter((c) => c.status === CycleStatus.DRAFT).length,
        active: activeCycles.length,
        completed: cycles.filter((c) =>
          [CycleStatus.COMPLETED, CycleStatus.FINALIZED, CycleStatus.ARCHIVED].includes(c.status),
        ).length,
      },
    };
  }

  async getBenchStrengthDashboard(organizationId?: string) {
    const plans = await this.succRepo.find({
      where: organizationId ? { organizationId, isCritical: true } : { isCritical: true },
      relations: [
        'targetEmployee',
        'organization',
        'successorSlates',
        'successorSlates.candidate',
        'successorSlates.candidate.organization',
      ],
    });

    const riskDistribution = {
      no_successor: 0,
      emergency_only: 0,
      ready_now: 0,
      development_pipeline: 0,
    };

    const planDetails = plans.map((plan) => {
      const hasReadyNow = plan.successorSlates.some(
        (s) => s.readiness === ReadinessCategory.READY_NOW,
      );
      const hasEmergency = plan.successorSlates.some((s) => s.isEmergencySuccessor);

      let riskLevel: string;
      if (plan.successorSlates.length === 0) {
        riskLevel = 'critical';
        riskDistribution.no_successor++;
      } else if (!hasReadyNow && hasEmergency) {
        riskLevel = 'high';
        riskDistribution.emergency_only++;
      } else if (hasReadyNow) {
        riskLevel = 'low';
        riskDistribution.ready_now++;
      } else {
        riskLevel = 'medium';
        riskDistribution.development_pipeline++;
      }

      return {
        planId: plan.id,
        targetRole: plan.targetRoleTitle,
        targetEmployee: `${plan.targetEmployee.firstName} ${plan.targetEmployee.lastName}`,
        organization: plan.organization.name,
        riskLevel,
        successorCount: plan.successorSlates.length,
        successors: plan.successorSlates
          .sort((a, b) => a.rank - b.rank)
          .map((s) => ({
            name: `${s.candidate.firstName} ${s.candidate.lastName}`,
            jobTitle: s.candidate.jobTitle,
            readiness: s.readiness,
            rank: s.rank,
            isEmergency: s.isEmergencySuccessor,
          })),
      };
    });

    return {
      riskDistribution,
      plans: planDetails,
      totalCriticalRoles: plans.length,
      coverageRate:
        plans.length > 0
          ? Math.round(
              (plans.filter((p) => p.successorSlates.length > 0).length / plans.length) * 100,
            )
          : 0,
    };
  }
}
