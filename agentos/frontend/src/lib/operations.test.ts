import { describe, expect, it } from 'vitest'
import {
  createWeeklyReport,
  loadOperations,
  OPERATIONS_STORAGE_KEY,
  weeklyReportCsv,
  weeklyReportMarkdown,
  type WorkProject,
  type WorkTask,
} from './operations'

const now = new Date('2026-12-28T12:00:00.000Z')

function task(overrides: Partial<WorkTask> = {}): WorkTask {
  return {
    id: 'task-1',
    title: 'Build "client" page',
    department: 'Technology',
    agent: 'Frontend Developer',
    priority: 'High',
    status: 'Completed',
    description: 'Implement the approved page.',
    acceptanceCriteria: ['Page builds'],
    projectId: 'project-1',
    createdAt: '2026-12-27T12:00:00.000Z',
    updatedAt: '2026-12-28T10:00:00.000Z',
    ...overrides,
  }
}

function project(overrides: Partial<WorkProject> = {}): WorkProject {
  return {
    id: 'project-1',
    name: 'Client site',
    department: 'Technology',
    status: 'In Progress',
    progress: 50,
    createdAt: '2026-12-20T12:00:00.000Z',
    updatedAt: '2026-12-27T12:00:00.000Z',
    ...overrides,
  }
}

describe('local operations reports', () => {
  it('counts only records in the last seven calendar days', () => {
    const report = createWeeklyReport([
      task(),
      task({ id: 'old-task', createdAt: '2026-12-20T12:00:00.000Z' }),
      task({ id: 'failed-task', status: 'Failed', createdAt: '2026-12-28T11:00:00.000Z' }),
    ], [project()], now)

    expect(report.tasksCreated).toBe(2)
    expect(report.tasksCompleted).toBe(1)
    expect(report.tasksFailed).toBe(1)
    expect(report.projectsUpdated).toBe(1)
  })

  it('quotes CSV cells and includes task and project rows', () => {
    const report = createWeeklyReport([task()], [project()], now)
    const csv = weeklyReportCsv(report)

    expect(csv).toContain('"Build ""client"" page"')
    expect(csv).toContain('"Project","Client site"')
    expect(csv.split('\r\n')).toHaveLength(3)
  })

  it('produces an honest empty-period report', () => {
    const report = createWeeklyReport([], [], now)
    const markdown = weeklyReportMarkdown(report)

    expect(report.tasksCreated).toBe(0)
    expect(markdown).toContain('No tasks were created during this period.')
    expect(markdown).toContain('No projects were updated during this period.')
  })

  it('does not silently accept corrupt saved data', () => {
    const storage = {
      getItem: (key: string) => key === OPERATIONS_STORAGE_KEY ? '{broken' : null,
    }

    expect(() => loadOperations(storage)).toThrow('Saved AgentOS data is invalid JSON.')
  })
})
