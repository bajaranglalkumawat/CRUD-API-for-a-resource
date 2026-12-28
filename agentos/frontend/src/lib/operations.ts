export type TaskStatus = 'Backlog' | 'Assigned' | 'In Progress' | 'Review' | 'Completed' | 'Failed'
export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface WorkTask {
  id: string
  title: string
  department: string
  agent: string
  priority: TaskPriority
  status: TaskStatus
  description: string
  acceptanceCriteria: string[]
  projectId: string
  createdAt: string
  updatedAt: string
}

export interface WorkProject {
  id: string
  name: string
  department: string
  status: string
  progress: number
  createdAt: string
  updatedAt: string
}

export interface WorkApproval {
  id: string
  action: string
  agent: string
  reason: string
  date: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

export interface CommandRecord {
  id: string
  command: string
  createdAt: string
  status: 'Planned' | 'Failed'
}

export interface LocalOperations {
  version: 1
  tasks: WorkTask[]
  projects: WorkProject[]
  approvals: WorkApproval[]
  commands: CommandRecord[]
  reports: WeeklyReport[]
}

export interface WeeklyReport {
  generatedAt: string
  periodStart: string
  periodEnd: string
  tasksCreated: number
  tasksCompleted: number
  tasksInProgress: number
  tasksInReview: number
  tasksFailed: number
  projectsCreated: number
  projectsUpdated: number
  tasks: WorkTask[]
  projects: WorkProject[]
}

export const OPERATIONS_STORAGE_KEY = 'agentos.operations.v1'

export function createEmptyOperations(): LocalOperations {
  return { version: 1, tasks: [], projects: [], approvals: [], commands: [], reports: [] }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

function isWorkTask(value: unknown): value is WorkTask {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.department === 'string' &&
    typeof value.agent === 'string' &&
    ['Low', 'Medium', 'High'].includes(String(value.priority)) &&
    ['Backlog', 'Assigned', 'In Progress', 'Review', 'Completed', 'Failed'].includes(String(value.status)) &&
    typeof value.description === 'string' &&
    isStringArray(value.acceptanceCriteria) &&
    typeof value.projectId === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
}

function isWorkProject(value: unknown): value is WorkProject {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.department === 'string' &&
    typeof value.status === 'string' &&
    typeof value.progress === 'number' &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
}

export function loadOperations(storage: Pick<Storage, 'getItem'>): LocalOperations {
  const raw = storage.getItem(OPERATIONS_STORAGE_KEY)
  if (raw === null) return createEmptyOperations()

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('Saved AgentOS data is invalid JSON. Export or clear the local data before continuing.')
  }

  if (!isRecord(value) || value.version !== 1 ||
      !Array.isArray(value.tasks) || !Array.isArray(value.projects) ||
      !Array.isArray(value.approvals) || !Array.isArray(value.commands) ||
      !Array.isArray(value.reports) ||
      !value.tasks.every(isWorkTask) || !value.projects.every(isWorkProject)) {
    throw new Error('Saved AgentOS data has an unsupported format.')
  }

  return value as unknown as LocalOperations
}

export function saveOperations(storage: Pick<Storage, 'setItem'>, value: LocalOperations): void {
  storage.setItem(OPERATIONS_STORAGE_KEY, JSON.stringify(value))
}

function inRange(date: string, start: Date, end: Date): boolean {
  const timestamp = new Date(date).getTime()
  return Number.isFinite(timestamp) && timestamp >= start.getTime() && timestamp <= end.getTime()
}

export function createWeeklyReport(
  tasks: WorkTask[],
  projects: WorkProject[],
  now = new Date(),
): WeeklyReport {
  const periodEndDate = new Date(now)
  periodEndDate.setHours(23, 59, 59, 999)
  const periodStartDate = new Date(now)
  periodStartDate.setDate(periodStartDate.getDate() - 6)
  periodStartDate.setHours(0, 0, 0, 0)

  const recentTasks = tasks.filter(task => inRange(task.createdAt, periodStartDate, periodEndDate))
  const recentProjects = projects.filter(project =>
    inRange(project.createdAt, periodStartDate, periodEndDate) ||
    inRange(project.updatedAt, periodStartDate, periodEndDate),
  )

  return {
    generatedAt: now.toISOString(),
    periodStart: periodStartDate.toISOString(),
    periodEnd: periodEndDate.toISOString(),
    tasksCreated: recentTasks.length,
    tasksCompleted: recentTasks.filter(task => task.status === 'Completed').length,
    tasksInProgress: recentTasks.filter(task => task.status === 'In Progress').length,
    tasksInReview: recentTasks.filter(task => task.status === 'Review').length,
    tasksFailed: recentTasks.filter(task => task.status === 'Failed').length,
    projectsCreated: recentProjects.filter(project => inRange(project.createdAt, periodStartDate, periodEndDate)).length,
    projectsUpdated: recentProjects.length,
    tasks: recentTasks,
    projects: recentProjects,
  }
}

function csvCell(value: string | number): string {
  const text = String(value)
  return `"${text.replaceAll('"', '""')}"`
}

export function weeklyReportCsv(report: WeeklyReport): string {
  const header = ['Record type', 'Title', 'Department', 'Assigned agent', 'Status', 'Priority', 'Created', 'Updated']
  const taskRows = report.tasks.map(task => [
    'Task', task.title, task.department, task.agent, task.status, task.priority, task.createdAt, task.updatedAt,
  ])
  const projectRows = report.projects.map(project => [
    'Project', project.name, project.department, '', project.status, '', project.createdAt, project.updatedAt,
  ])
  return [header, ...taskRows, ...projectRows].map(row => row.map(csvCell).join(',')).join('\r\n')
}

export function weeklyReportMarkdown(report: WeeklyReport): string {
  const start = new Date(report.periodStart).toLocaleDateString()
  const end = new Date(report.periodEnd).toLocaleDateString()
  const taskLines = report.tasks.length
    ? report.tasks.map(task => `- **${task.title}** (${task.department}) — ${task.status}, ${task.priority} priority`).join('\n')
    : '- No tasks were created during this period.'
  const projectLines = report.projects.length
    ? report.projects.map(project => `- **${project.name}** (${project.department}) — ${project.status}, ${project.progress}%`).join('\n')
    : '- No projects were updated during this period.'

  return [
    '# Weekly Operations Report',
    '',
    `Period: ${start} – ${end}`,
    `Generated: ${new Date(report.generatedAt).toLocaleString()}`,
    '',
    '## Summary',
    `- Tasks created: ${report.tasksCreated}`,
    `- Completed: ${report.tasksCompleted}`,
    `- In progress: ${report.tasksInProgress}`,
    `- In review: ${report.tasksInReview}`,
    `- Failed: ${report.tasksFailed}`,
    `- Projects created: ${report.projectsCreated}`,
    `- Projects updated: ${report.projectsUpdated}`,
    '',
    '## Tasks',
    taskLines,
    '',
    '## Projects',
    projectLines,
    '',
    'This report is generated from AgentOS local task and project records.',
    '',
  ].join('\n')
}
