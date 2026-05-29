export type UserRole = 'system_admin' | 'hrbp' | 'executive' | 'reviewer' | 'facilitator' | 'viewer';

export type CycleStatus =
  | 'draft' | 'planning' | 'reviewer_assignment' | 'in_progress'
  | 'calibration' | 'awaiting_approval' | 'finalized' | 'completed' | 'archived';

export type ReadinessCategory = 'ready_now' | 'one_to_two_years' | 'three_to_five_years';
export type RetentionRisk = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
  effectiveStartDate: string;
  effectiveEndDate: string | null;
  hrbpUserId: string | null;
  children?: Organization[];
}

export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  jobFamily: string;
  jobLevel: string;
  organizationId: string;
  organization?: Organization;
  managerId: string | null;
  manager?: Employee;
  criticalRoleFlag: boolean;
  hireDate: string | null;
  isActive: boolean;
}

export interface ReviewCycle {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  organization?: Organization;
  status: CycleStatus;
  startDate: string;
  endDate: string;
  calibrationDate: string | null;
  approvalDeadline: string | null;
  facilitatorId: string | null;
  facilitator?: User;
  createdBy: string;
  createdAt: string;
}

export interface Assessment {
  id: string;
  cycleId: string;
  employeeId: string;
  employee?: Employee;
  reviewerId: string;
  reviewer?: User;
  performanceRating: number | null;
  potentialRating: number | null;
  leadershipRating: number | null;
  valuesAlignmentRating: number | null;
  learningAgilityRating: number | null;
  retentionRisk: RetentionRisk | null;
  mobilityFlag: boolean;
  strengthsComments: string;
  developmentComments: string;
  overallComments: string;
  calibrationAdjustment: number;
  calibrationNotes: string;
  isDraft: boolean;
  submittedAt: string | null;
  locked: boolean;
}

export interface SuccessorSlate {
  id: string;
  successionPlanId: string;
  candidateEmployeeId: string;
  candidate?: Employee;
  readiness: ReadinessCategory;
  rank: number;
  notes: string;
  isEmergencySuccessor: boolean;
}

export interface SuccessionPlan {
  id: string;
  organizationId: string;
  organization?: Organization;
  cycleId: string | null;
  targetEmployeeId: string;
  targetEmployee?: Employee;
  targetRoleTitle: string;
  isCritical: boolean;
  notes: string;
  successorSlates: SuccessorSlate[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  entityType: string;
  entityId: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues: Record<string, unknown>;
  newValues: Record<string, unknown>;
  createdAt: string;
}

export interface ExecutiveDashboard {
  summary: {
    totalEmployees: number;
    activeCycles: number;
    totalCriticalRoles: number;
    coveredCriticalRoles: number;
    successionCoverageRate: number;
  };
  benchStrength: {
    readyNow: number;
    oneToTwoYears: number;
    threeToFiveYears: number;
    total: number;
  };
  cycleCompletion: Array<{
    cycleId: string;
    cycleName: string;
    status: CycleStatus;
    totalAssessments: number;
    submittedAssessments: number;
    completionRate: number;
    endDate: string;
  }>;
  cycleSummary: {
    draft: number;
    active: number;
    completed: number;
  };
}

export interface NineBoxEmployee {
  employeeId: string;
  employeeName: string;
  jobTitle: string;
  performanceRating: number;
  potentialRating: number;
  retentionRisk: RetentionRisk;
  mobilityFlag: boolean;
}
