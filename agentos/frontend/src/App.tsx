import { useEffect, useMemo, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Activity, ArrowDown, BarChart3, Bell, Bot, BriefcaseBusiness,
  Check, CheckCircle2, ChevronDown, CircleAlert, Clock3, Command, Database,
  Download, FileCheck2, FolderKanban, Inbox, LayoutDashboard, Megaphone, Menu,
  MonitorCog, Search, Send, Settings as SettingsIcon, SlidersHorizontal, Sparkles,
  Users, Workflow, Zap, Building2, DollarSign
} from 'lucide-react'
import {
  createEmptyOperations, createWeeklyReport, loadOperations, OPERATIONS_STORAGE_KEY,
  saveOperations, weeklyReportCsv, weeklyReportMarkdown,
  type LocalOperations, type TaskStatus, type WeeklyReport, type WorkTask
} from './lib/operations'

type Page = 'Overview' | 'AI Command Center' | 'Organization' | 'Live Agents' | 'Task Manager' | 'Projects' | 'Workflow Board' | 'Approvals' | 'Deliverables' | 'Analytics' | 'Settings'
const departments: { name: string; icon: LucideIcon; color: string }[] = [
  { name: 'Sales', icon: Users, color: '#3B82F6' },
  { name: 'Marketing', icon: Megaphone, color: '#A855F7' },
  { name: 'CRM', icon: Database, color: '#14B8A6' },
  { name: 'Technology', icon: MonitorCog, color: '#6366F1' },
  { name: 'Operations', icon: SlidersHorizontal, color: '#F59E0B' },
  { name: 'Finance', icon: DollarSign, color: '#10B981' },
]

const specialists: Record<string, string[]> = {
  Technology: ['Software Architect', 'Frontend Developer', 'Backend Developer', 'Database Engineer', 'QA Tester', 'DevOps Agent'],
  Sales: ['Lead Researcher', 'Lead Qualification Agent', 'Email Writer', 'Outreach Assistant'],
  Marketing: ['SEO Specialist', 'Content Writer', 'Social Media Manager', 'Ads Researcher'],
  CRM: ['Data Entry Agent', 'Lead Manager', 'Follow-up Agent', 'CRM Analyst'],
  Operations: ['Task Coordinator', 'Quality Reviewer', 'Documentation Agent', 'Report Generator'],
  Finance: ['Expense Tracker', 'Cost Analyst', 'Invoice Assistant'],
}

const navItems: { label: Page; icon: LucideIcon }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'AI Command Center', icon: Command },
  { label: 'Organization', icon: Building2 },
  { label: 'Live Agents', icon: Bot },
  { label: 'Task Manager', icon: CheckCircle2 },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Workflow Board', icon: Workflow },
  { label: 'Approvals', icon: FileCheck2 },
  { label: 'Deliverables', icon: Inbox },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Settings', icon: SettingsIcon },
]

const taskStatuses: TaskStatus[] = ['Backlog', 'Assigned', 'In Progress', 'Review', 'Completed', 'Failed']

function downloadFile(filename: string, content: string, contentType: string) {
  const blob = new Blob([content], { type: contentType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function safeFilename(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'agentos'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString()
}

function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge ${key}`}><span className="status-dot" />{status}</span>
}

function StatCard({ label, value, icon: Icon, detail, tone }: {
  label: string
  value: number | string
  icon: LucideIcon
  detail: string
  tone: 'blue' | 'green' | 'orange' | 'purple' | 'red'
}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong></div><span className={`trend ${tone}`}>{detail}</span></div>
}

function Sidebar({ page, setPage, open, setOpen }: {
  page: Page
  setPage: (page: Page) => void
  open: boolean
  setOpen: (open: boolean) => void
}) {
  return <>
    {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Zap size={19} fill="currentColor" /></div><div><strong>AgentOS</strong><span>AGENCY OPERATIONS</span></div></div>
      <nav>{navItems.map(({ label, icon: Icon }) => <button key={label} className={page === label ? 'active' : ''} onClick={() => { setPage(label); setOpen(false) }}><Icon size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-footer"><div className="online-row"><span className="status-dot" /><span>Local workspace mode</span></div><div className="founder"><div className="avatar">BK</div><div><strong>Founder</strong><span>Workspace owner</span></div><ChevronDown size={15} /></div></div>
    </aside>
  </>
}

function Topbar({ page, setOpen }: { page: Page; setOpen: (open: boolean) => void }) {
  return <header className="topbar"><button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div><span className="breadcrumb">AgentOS / <b>{page}</b></span></div><div className="top-actions"><span className="local-pill">LOCAL · NO CLOUD ACTIONS</span><button className="icon-button notification" aria-label="Notifications"><Bell size={18} /></button></div></header>
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function TaskTable({ data, onStatusChange }: { data: WorkTask[]; onStatusChange: (id: string, status: TaskStatus) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Task</th><th>Department</th><th>Assigned role</th><th>Priority</th><th>Status</th><th>Created</th></tr></thead><tbody>
    {data.length ? data.map(task => <tr key={task.id}><td><strong>{task.title}</strong><small className="table-description">{task.description}</small></td><td>{task.department}</td><td>{task.agent}</td><td><StatusBadge status={task.priority} /></td><td><select className="inline-status" aria-label={`Set status for ${task.title}`} value={task.status} onChange={event => onStatusChange(task.id, event.target.value as TaskStatus)}>{taskStatuses.map(status => <option key={status}>{status}</option>)}</select></td><td>{formatDate(task.createdAt)}</td></tr>) :
      <tr><td colSpan={6}><div className="empty-state"><Inbox size={24} /><strong>No matching tasks</strong><span>Create a plan in AI Command Center to add real work items.</span></div></td></tr>}
  </tbody></table></div>
}

function AgentCard({ name, department }: { name: string; department: string }) {
  return <div className="agent-card"><div className="agent-card-head"><div className="agent-avatar">{name.split(' ').map(part => part[0]).join('').slice(0, 2)}</div><StatusBadge status="Idle" /></div><h3>{name}</h3><p>{department}</p><div className="agent-meta"><span>Role template</span><span>Runs only when assigned</span></div><div className="task-line"><span>No active task</span><strong>—</strong></div></div>
}

function DepartmentCard({ department }: { department: typeof departments[number] }) {
  const Icon = department.icon
  const roles = specialists[department.name] ?? []
  return <div className="department-card"><div className="department-head"><div className="department-icon" style={{ background: `${department.color}18`, color: department.color }}><Icon size={20} /></div><div><h3>{department.name}</h3><p>Department role templates</p></div><span className="role-count">{roles.length} roles</span></div><div className="specialist-list">{roles.map(role => <span key={role}><Bot size={13} />{role}</span>)}</div></div>
}

function CommandInput({ onSubmit, disabled }: { onSubmit: (command: string) => void; disabled: boolean }) {
  const [value, setValue] = useState('')
  const submit = () => {
    if (!disabled && value.trim()) {
      onSubmit(value.trim())
      setValue('')
    }
  }
  return <div className="command-input"><Sparkles size={20} /><input value={value} onChange={event => setValue(event.target.value)} onKeyDown={event => event.key === 'Enter' && submit()} placeholder="Describe a real client deliverable or agency task..." /><button onClick={submit} disabled={disabled || !value.trim()}><Send size={16} />Plan with local AI</button></div>
}

function CommandCenter({ operations, setOperations, workspace, setWorkspace }: {
  operations: LocalOperations
  setOperations: Dispatch<SetStateAction<LocalOperations>>
  workspace: WorkspaceInfo
  setWorkspace: (workspace: WorkspaceInfo) => void
}) {
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [ollama, setOllama] = useState<{ model: string; installed: boolean } | null>(null)
  const [plan, setPlan] = useState<{ projectId: string; taskIds: string[]; summary: string } | null>(null)
  const [files, setFiles] = useState<WorkspaceFile[]>([])
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [proposal, setProposal] = useState<CodeProposal | null>(null)
  const [checks, setChecks] = useState<string[]>([])
  const [checkOutput, setCheckOutput] = useState('')

  const latestTasks = plan ? operations.tasks.filter(task => plan.taskIds.includes(task.id)) : []

  const chooseWorkspace = async () => {
    setError('')
    try {
      if (!window.agentOS) throw new Error('Workspace access requires the Electron desktop app.')
      const selected = await window.agentOS.selectWorkspace()
      setWorkspace(selected)
      setFiles([])
      setChecks([])
      setProposal(null)
      setNotice(selected.path ? `Selected project: ${selected.path}` : '')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const checkRuntime = async () => {
    setError('')
    try {
      if (!window.agentOS) throw new Error('Local Ollama access requires the Electron desktop app.')
      const result = await window.agentOS.checkOllama()
      setOllama({ model: result.model, installed: result.installed })
      if (!result.installed) throw new Error(`Ollama is running, but ${result.model} is not installed. Install that model locally and retry.`)
    } catch (reason) {
      setOllama(null)
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const loadWorkspaceFiles = async () => {
    setError('')
    try {
      if (!window.agentOS) throw new Error('Workspace inspection requires the Electron desktop app.')
      const [availableFiles, availableChecks] = await Promise.all([
        window.agentOS.listWorkspaceFiles(),
        window.agentOS.listProjectChecks(),
      ])
      setFiles(availableFiles)
      setChecks(availableChecks)
      setNotice(`Found ${availableFiles.length} supported source files and ${availableChecks.length} runnable project checks.`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const createPlan = async (command: string) => {
    setWorking(true)
    setError('')
    setNotice('')
    setProposal(null)
    try {
      if (!window.agentOS) throw new Error('Local AI planning requires the Electron desktop app. Start it with npm run electron:dev.')
      if (!workspace.path) throw new Error('Select your client project folder before assigning work.')
      const result = await window.agentOS.createPlan(command)
      const now = new Date().toISOString()
      const projectId = crypto.randomUUID()
      const taskIds = result.tasks.map(() => crypto.randomUUID())
      const project: LocalOperations['projects'][number] = {
        id: projectId,
        name: result.summary,
        department: result.tasks[0]?.department ?? 'Technology',
        status: 'Planning',
        progress: 0,
        createdAt: now,
        updatedAt: now,
      }
      const tasks: WorkTask[] = result.tasks.map((item, index) => ({
        id: taskIds[index],
        title: item.title,
        department: item.department,
        agent: item.role,
        priority: item.priority,
        status: 'Backlog',
        description: item.description,
        acceptanceCriteria: item.acceptanceCriteria,
        projectId,
        createdAt: now,
        updatedAt: now,
      }))
      const commandRecord = { id: crypto.randomUUID(), command, createdAt: now, status: 'Planned' as const }
      setOperations(current => ({
        ...current,
        projects: [project, ...current.projects],
        tasks: [...tasks, ...current.tasks],
        commands: [commandRecord, ...current.commands].slice(0, 100),
      }))
      setPlan({ projectId, taskIds, summary: result.summary })
      setSelectedTaskId(taskIds[0] ?? '')
      setNotice('Plan saved locally. No code has been changed yet.')
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : String(reason)
      setError(message)
      setOperations(current => ({
        ...current,
        commands: [{ id: crypto.randomUUID(), command, createdAt: new Date().toISOString(), status: 'Failed' as const }, ...current.commands].slice(0, 100),
      }))
    } finally {
      setWorking(false)
    }
  }

  const generateProposal = async () => {
    setError('')
    setNotice('')
    setProposal(null)
    try {
      const task = operations.tasks.find(item => item.id === selectedTaskId)
      if (!task) throw new Error('Select a task first.')
      if (!window.agentOS) throw new Error('Code proposals require the Electron desktop app.')
      const result = await window.agentOS.proposeChanges({
        task: `${task.title}\n${task.description}\nAcceptance criteria:\n${task.acceptanceCriteria.join('\n')}`,
        filePaths: selectedFiles,
      })
      setProposal(result)
      if (result.changes.length === 0) setNotice(result.summary)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const applyProposal = async () => {
    if (!proposal || !window.agentOS) return
    setError('')
    setNotice('')
    try {
      const result = await window.agentOS.applyChanges(proposal.id)
      if (!result.applied) {
        setNotice('Change application was cancelled.')
        return
      }
      setOperations(current => ({
        ...current,
        tasks: current.tasks.map(task => task.id === selectedTaskId
          ? { ...task, status: 'Review', updatedAt: new Date().toISOString() }
          : task),
      }))
      setNotice(`Applied ${result.paths.length} reviewed file change(s). Nothing was committed, pushed, or deployed.`)
      setProposal(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const runCheck = async (script: string) => {
    setError('')
    setCheckOutput('')
    try {
      if (!window.agentOS) throw new Error('Project checks require the Electron desktop app.')
      const result = await window.agentOS.runProjectCheck(script)
      if (result.cancelled) {
        setNotice('Project check cancelled.')
        return
      }
      setCheckOutput(result.output || '(The script produced no output.)')
      setNotice(result.success ? `npm ${script} passed.` : `npm ${script} failed with exit code ${result.exitCode ?? 'unknown'}.`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  return <>
    <PageHeader title="AI Command Center" subtitle="Local Ollama plans real work against a project folder you select. Code changes require explicit review." />
    <section className="workspace-strip panel"><div><strong>Selected project</strong><span>{workspace.path ?? workspace.error ?? 'No project folder selected'}</span></div><button className="secondary-button" onClick={chooseWorkspace}><FolderKanban size={15} />Choose folder</button><button className="secondary-button" onClick={checkRuntime}><Zap size={15} />Check Ollama</button><span className={`runtime-state ${ollama?.installed ? 'ready' : ''}`}>{ollama ? `${ollama.model} ${ollama.installed ? 'ready' : 'missing'}` : 'Ollama not checked'}</span></section>
    <section className="command-hero"><div className="command-glow"><Sparkles size={22} /></div><h2>Assign real work to your agency team</h2><p>Planning runs on your local Ollama model. Select the client project folder first.</p><CommandInput onSubmit={createPlan} disabled={working} />{working && <div className="working-line"><span className="spinner" />Local AI is preparing a task breakdown…</div>}</section>
    {error && <div className="notice error"><CircleAlert size={16} />{error}</div>}
    {notice && <div className="notice success"><CheckCircle2 size={16} />{notice}</div>}
    {plan && <div className="workbench-grid">
      <section className="panel"><div className="panel-title"><div><h2>Project plan</h2><p>{plan.summary}</p></div><StatusBadge status="Backlog" /></div><div className="plan-task-list">{latestTasks.map(task => <button key={task.id} className={`plan-task ${selectedTaskId === task.id ? 'selected' : ''}`} onClick={() => { setSelectedTaskId(task.id); setProposal(null) }}><span><strong>{task.title}</strong><small>{task.department} · {task.agent}</small></span><StatusBadge status={task.priority} /></button>)}</div></section>
      <section className="panel"><div className="panel-title"><div><h2>Review and deliver</h2><p>Inspect project files, propose changes, run checks.</p></div></div>
        <div className="workbench-actions"><button className="secondary-button" onClick={loadWorkspaceFiles}><Search size={15} />Scan selected project</button>
          {checks.map(script => <button className="secondary-button" key={script} onClick={() => runCheck(script)}><CheckCircle2 size={15} />Run {script}</button>)}
        </div>
        {files.length > 0 && <div className="file-picker"><strong>Select up to 4 source files for a code proposal</strong><div>{files.map(file => <label key={file.path}><input type="checkbox" checked={selectedFiles.includes(file.path)} disabled={!selectedFiles.includes(file.path) && selectedFiles.length >= 4} onChange={event => setSelectedFiles(current => event.target.checked ? [...current, file.path] : current.filter(path => path !== file.path))} /><span>{file.path}</span></label>)}</div><button className="primary-button" disabled={!selectedFiles.length || !selectedTaskId} onClick={generateProposal}><Sparkles size={15} />Generate code proposal</button></div>}
        {proposal && <div className="proposal"><h3>{proposal.summary}</h3>{proposal.changes.length === 0 ? <p>No safe file changes were proposed.</p> : proposal.changes.map(change => <article key={change.path}><strong>{change.path}</strong><p>{change.reason}</p><details><summary>Review complete proposed file</summary><pre>{change.newContent}</pre></details><details><summary>Compare with current file</summary><pre>{change.oldContent}</pre></details></article>)}{proposal.changes.length > 0 && <button className="primary-button" onClick={applyProposal}><Check size={15} />Apply reviewed changes</button>}</div>}
        {checkOutput && <pre className="check-output">{checkOutput}</pre>}
      </section>
    </div>}
    {!plan && operations.commands.length > 0 && <section className="panel history-panel"><div className="panel-title"><div><h2>Recent commands</h2><p>Saved locally</p></div></div>{operations.commands.slice(0, 6).map(command => <div className="history-row" key={command.id}><span>{new Date(command.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span><strong>{command.command}</strong><StatusBadge status={command.status} /></div>)}</section>}
  </>
}

function Overview({ operations, onGenerateReport, onStatusChange }: {
  operations: LocalOperations
  onGenerateReport: () => void
  onStatusChange: (id: string, status: TaskStatus) => void
}) {
  const completed = operations.tasks.filter(task => task.status === 'Completed').length
  const active = operations.tasks.filter(task => task.status === 'In Progress').length
  const open = operations.tasks.filter(task => !['Completed', 'Failed'].includes(task.status)).length
  return <>
    <PageHeader title="Agency operations" subtitle="Live counts from your locally saved projects and tasks." action={<button className="primary-button" onClick={onGenerateReport}><Download size={15} />Generate weekly report</button>} />
    <div className="stat-grid">
      <StatCard label="Departments" value={departments.length} icon={Building2} detail="Configured" tone="blue" />
      <StatCard label="Projects" value={operations.projects.length} icon={FolderKanban} detail="Saved locally" tone="purple" />
      <StatCard label="Open tasks" value={open} icon={Clock3} detail="Not completed" tone="orange" />
      <StatCard label="Completed tasks" value={completed} icon={CheckCircle2} detail={`${active} in progress`} tone="green" />
    </div>
    <div className="overview-grid"><section className="panel"><div className="panel-title"><div><h2>Departments</h2><p>Role templates; AI runs only when assigned work.</p></div></div><div className="department-mini-grid">{departments.map(department => { const Icon = department.icon; const count = operations.tasks.filter(task => task.department.toLowerCase() === department.name.toLowerCase()).length; return <div className="department-mini" key={department.name}><div style={{ color: department.color }}><Icon size={17} /></div><strong>{department.name}</strong><span>{count} saved tasks</span></div> })}</div></section>
      <section className="panel task-distribution"><div className="panel-title"><div><h2>Task status</h2><p>Current saved workload</p></div></div>{operations.tasks.length ? <div className="distribution-list distribution-full">{taskStatuses.map(status => <span key={status}><i className={status.toLowerCase().replaceAll(' ', '-')} />{status}<b>{operations.tasks.filter(task => task.status === status).length}</b></span>)}</div> : <div className="empty-state tall"><Inbox size={25} /><strong>No work yet</strong><span>Create a plan in AI Command Center.</span></div>}</section></div>
    <div className="overview-bottom"><section className="panel"><div className="panel-title"><div><h2>Recently created tasks</h2><p>Real records from your agency workspace</p></div></div><TaskTable data={operations.tasks.slice(0, 5)} onStatusChange={onStatusChange} /></section><section className="panel"><div className="panel-title"><div><h2>Projects</h2><p>Work generated from your commands</p></div></div>{operations.projects.length ? <div className="project-list">{operations.projects.slice(0, 5).map(project => <div className="project-row" key={project.id}><div className="project-icon"><FolderKanban size={16} /></div><div><strong>{project.name}</strong><span>{project.department} · {project.status}</span></div><div className="project-progress"><b>{project.progress}%</b><div><i style={{ width: `${project.progress}%` }} /></div></div></div>)}</div> : <div className="empty-state tall"><FolderKanban size={25} /><strong>No projects yet</strong><span>Accepted plans create project records.</span></div>}</section></div>
  </>
}

function Organization() {
  return <><PageHeader title="Organization" subtitle="Agency department structure and available role templates." /><div className="hierarchy"><div className="hierarchy-node founder-node"><div className="hierarchy-avatar">BK</div><strong>Founder</strong><span>Account owner</span></div><div className="hierarchy-line"><i /><ArrowDown size={13} /></div><div className="hierarchy-node main-node"><Zap size={18} /><div><strong>Main Head AI</strong><span>Local Ollama task planner</span></div></div><div className="hierarchy-line"><i /></div><div className="hierarchy-node pm-node"><BriefcaseBusiness size={18} /><div><strong>Project Manager AI</strong><span>Task breakdown and coordination</span></div></div></div><p className="muted-note">Department specialists are role templates. AgentOS reports a role as working only while a local task is being processed.</p><div className="organization-grid">{departments.map(department => <DepartmentCard key={department.name} department={department} />)}</div></>
}

function LiveAgents({ operations }: { operations: LocalOperations }) {
  return <><PageHeader title="Agency team" subtitle="Available local AI role templates. No background agents run without a submitted task." action={<StatusBadge status="Idle" />} /><div className="notice"><Activity size={16} />{operations.tasks.filter(task => task.status === 'In Progress').length} tasks are marked in progress in your local registry. This page does not claim independent agent activity.</div><div className="organization-grid">{departments.flatMap(department => specialists[department.name].map(name => <AgentCard key={`${department.name}-${name}`} name={name} department={department.name} />))}</div></>
}

function TaskManager({ operations, onStatusChange }: {
  operations: LocalOperations
  onStatusChange: (id: string, status: TaskStatus) => void
}) {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('All')
  const [status, setStatus] = useState('All')
  const data = useMemo(() => operations.tasks.filter(task =>
    (department === 'All' || task.department.toLowerCase() === department.toLowerCase()) &&
    (status === 'All' || task.status === status) &&
    `${task.title} ${task.agent} ${task.description}`.toLowerCase().includes(query.toLowerCase()),
  ), [operations.tasks, query, department, status])
  return <><PageHeader title="Task Manager" subtitle="Search, filter, and update tasks saved by local AI planning." /><div className="filter-bar"><div className="search-field"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tasks or roles..." /></div><select value={department} onChange={event => setDepartment(event.target.value)}><option>All</option>{departments.map(item => <option key={item.name}>{item.name}</option>)}</select><select value={status} onChange={event => setStatus(event.target.value)}><option>All</option>{taskStatuses.map(item => <option key={item}>{item}</option>)}</select></div><section className="panel"><TaskTable data={data} onStatusChange={onStatusChange} /></section></>
}

function Projects({ operations }: { operations: LocalOperations }) {
  return <><PageHeader title="Projects" subtitle="Projects created from accepted local AI task plans." />{operations.projects.length ? <div className="project-grid">{operations.projects.map(project => <section className="project-card" key={project.id}><div className="project-card-head"><div className="project-icon"><FolderKanban size={18} /></div><StatusBadge status={project.status} /></div><h3>{project.name}</h3><p>{project.department} Department</p><div className="task-line"><span>Progress</span><strong>{project.progress}%</strong></div><div className="progress-track"><div style={{ width: `${project.progress}%` }} /></div><small className="project-created">Created {formatDate(project.createdAt)}</small></section>)}</div> : <div className="panel"><div className="empty-state tall"><FolderKanban size={28} /><strong>No projects yet</strong><span>Submit a command and accept its local task plan.</span></div></div>}</>
}

function WorkflowBoard({ operations, onStatusChange }: {
  operations: LocalOperations
  onStatusChange: (id: string, status: TaskStatus) => void
}) {
  const columns: TaskStatus[] = ['Backlog', 'Assigned', 'In Progress', 'Review', 'Completed']
  return <><PageHeader title="Workflow Board" subtitle="Move saved tasks through the delivery workflow. Failed tasks appear in Task Manager." /><div className="kanban">{columns.map(status => {
    const tasks = operations.tasks.filter(task => task.status === status)
    return <section className="kanban-column" key={status}><div className="kanban-head"><strong>{status}</strong><span>{tasks.length}</span></div>{tasks.map(task => <article className="kanban-card" key={task.id}><div><StatusBadge status={task.priority} /><small>{task.department}</small></div><h3>{task.title}</h3><p>{task.description}</p><div className="kanban-task-foot"><span>{task.agent}</span><select aria-label={`Move ${task.title}`} value={task.status} onChange={event => onStatusChange(task.id, event.target.value as TaskStatus)}>{columns.concat('Failed').map(item => <option key={item}>{item}</option>)}</select></div></article>)}</section>
  })}</div></>
}

function Approvals({ operations }: { operations: LocalOperations }) {
  return <><PageHeader title="Approvals" subtitle="Only explicit local code changes are available for approval. External actions are disabled." />{operations.approvals.length ? <div className="approval-grid">{operations.approvals.map(approval => <article className="approval-card" key={approval.id}><div className="approval-top"><div className="approval-icon"><FileCheck2 size={18} /></div><StatusBadge status={approval.status} /></div><h3>{approval.action}</h3><p className="approval-reason">{approval.reason}</p><div className="approval-meta"><span>{approval.agent}</span><time>{approval.date}</time></div></article>)}</div> : <div className="panel"><div className="empty-state tall"><CheckCircle2 size={28} /><strong>No pending external approvals</strong><span>Code proposals are reviewed and confirmed in AI Command Center.</span></div></div>}</>
}

function Deliverables({ operations, onExportReport }: { operations: LocalOperations; onExportReport: (report: WeeklyReport, format: 'md' | 'csv' | 'json') => void }) {
  return <><PageHeader title="Deliverables" subtitle="Downloadable reports generated from your saved project and task data." />{operations.reports.length ? <div className="report-list">{operations.reports.map(report => <article className="report-card" key={report.generatedAt}><div className="deliverable-preview"><FileCheck2 size={34} /><span>LOCAL REPORT</span></div><div className="report-card-copy"><h3>Weekly Operations Report</h3><p>{formatDate(report.periodStart)} – {formatDate(report.periodEnd)}</p><span>{report.tasksCreated} tasks · {report.projectsUpdated} projects · Generated {new Date(report.generatedAt).toLocaleString()}</span></div><div className="report-actions"><button onClick={() => onExportReport(report, 'md')}>Download report (.md)</button><button onClick={() => onExportReport(report, 'csv')}>Export data (.csv)</button><button onClick={() => onExportReport(report, 'json')}>Export data (.json)</button></div></article>)}</div> : <div className="panel"><div className="empty-state tall"><Inbox size={28} /><strong>No reports generated yet</strong><span>Generate a weekly report from Overview to create and export one.</span></div></div>}</>
}

function Analytics({ operations }: { operations: LocalOperations }) {
  const report = createWeeklyReport(operations.tasks, operations.projects)
  const departmentTotals = departments.map(department => ({
    ...department,
    count: operations.tasks.filter(task => task.department.toLowerCase() === department.name.toLowerCase()).length,
  }))
  const maxCount = Math.max(1, ...departmentTotals.map(department => department.count))
  return <><PageHeader title="Analytics" subtitle="Metrics calculated from locally saved tasks and projects." /><div className="stat-grid"><StatCard label="Tasks created (7d)" value={report.tasksCreated} icon={CheckCircle2} detail={`${report.tasksCompleted} completed`} tone="green" /><StatCard label="In progress" value={report.tasksInProgress} icon={Activity} detail="Current status" tone="blue" /><StatCard label="In review" value={report.tasksInReview} icon={Clock3} detail="Awaiting review" tone="purple" /><StatCard label="Failed" value={report.tasksFailed} icon={CircleAlert} detail="Needs attention" tone="red" /></div><section className="panel"><div className="panel-title"><div><h2>Tasks by department</h2><p>All saved tasks</p></div></div><div className="workload">{departmentTotals.map(department => <div key={department.name}><span>{department.name}</span><div><i style={{ width: `${department.count / maxCount * 100}%`, background: department.color }} /></div><b>{department.count}</b></div>)}</div></section></>
}

function Settings({ workspace, onSelectWorkspace, onExportData, onResetData }: {
  workspace: WorkspaceInfo
  onSelectWorkspace: () => void
  onExportData: () => void
  onResetData: () => void
}) {
  return <><PageHeader title="Settings" subtitle="Local-only AgentOS configuration." /><div className="settings-grid"><section className="panel settings-panel"><h2>Project workspace</h2><div className="settings-row"><div><strong>Selected folder</strong><span>{workspace.path ?? workspace.error ?? 'Not selected'}</span></div><button onClick={onSelectWorkspace}>Choose</button></div><div className="settings-row"><div><strong>File permissions</strong><span>Changes require a separate native confirmation. No push or deploy.</span></div><StatusBadge status="Approval required" /></div></section><section className="panel settings-panel"><h2>Local records</h2><div className="settings-row"><div><strong>Export all AgentOS data</strong><span>Download a JSON backup of local projects, tasks, approvals, and reports.</span></div><button onClick={onExportData}>Export</button></div><div className="settings-row"><div><strong>Reset local data</strong><span>Delete this app's saved records from this device only.</span></div><button className="danger-button" onClick={onResetData}>Reset</button></div></section></div></>
}

function App() {
  const [initialLoad] = useState(() => {
    try {
      return { data: loadOperations(window.localStorage), error: '' }
    } catch (error) {
      return { data: createEmptyOperations(), error: error instanceof Error ? error.message : String(error) }
    }
  })
  const [operations, setOperations] = useState(initialLoad.data)
  const [dataError, setDataError] = useState(initialLoad.error)
  const [saveError, setSaveError] = useState('')
  const [page, setPage] = useState<Page>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [workspace, setWorkspace] = useState<WorkspaceInfo>({ path: null })

  useEffect(() => {
    if (initialLoad.error) return
    try {
      saveOperations(window.localStorage, operations)
      setSaveError('')
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    }
  }, [operations, initialLoad.error])

  useEffect(() => {
    if (!window.agentOS) return
    window.agentOS.getWorkspace().then(setWorkspace).catch(error => {
      setWorkspace({ path: null, error: error instanceof Error ? error.message : String(error) })
    })
  }, [])

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    const now = new Date().toISOString()
    setOperations(current => {
      const tasks = current.tasks.map(task => task.id === taskId ? { ...task, status, updatedAt: now } : task)
      const projectIds = new Set(tasks.filter(task => task.id === taskId).map(task => task.projectId))
      const projects = current.projects.map(project => {
        if (!projectIds.has(project.id)) return project
        const projectTasks = tasks.filter(task => task.projectId === project.id)
        const completed = projectTasks.filter(task => task.status === 'Completed').length
        return {
          ...project,
          progress: projectTasks.length ? Math.round(completed / projectTasks.length * 100) : 0,
          status: completed === projectTasks.length ? 'Completed' : status === 'In Progress' || status === 'Review' ? status : 'Planning',
          updatedAt: now,
        }
      })
      return { ...current, tasks, projects }
    })
  }

  const exportReport = (report: WeeklyReport, format: 'md' | 'csv' | 'json') => {
    const date = safeFilename(report.periodEnd.slice(0, 10))
    if (format === 'md') downloadFile(`agentos-weekly-report-${date}.md`, weeklyReportMarkdown(report), 'text/markdown;charset=utf-8')
    if (format === 'csv') downloadFile(`agentos-weekly-data-${date}.csv`, `\uFEFF${weeklyReportCsv(report)}`, 'text/csv;charset=utf-8')
    if (format === 'json') downloadFile(`agentos-weekly-data-${date}.json`, JSON.stringify(report, null, 2), 'application/json;charset=utf-8')
  }

  const generateReport = () => {
    const report = createWeeklyReport(operations.tasks, operations.projects)
    setOperations(current => ({ ...current, reports: [report, ...current.reports].slice(0, 30) }))
    exportReport(report, 'md')
  }

  const chooseWorkspace = async () => {
    try {
      if (!window.agentOS) throw new Error('Folder selection requires the Electron desktop app.')
      setWorkspace(await window.agentOS.selectWorkspace())
    } catch (error) {
      setWorkspace({ path: null, error: error instanceof Error ? error.message : String(error) })
    }
  }

  const exportAllData = () => downloadFile(
    `agentos-local-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(operations, null, 2),
    'application/json;charset=utf-8',
  )

  const resetData = () => {
    if (!window.confirm('Delete all locally saved AgentOS tasks, projects, command history, approvals, and reports? This cannot be undone.')) return
    try {
      window.localStorage.removeItem(OPERATIONS_STORAGE_KEY)
      setOperations(createEmptyOperations())
      setDataError('')
      setSaveError('')
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    }
  }

  const content = (() => {
    switch (page) {
      case 'AI Command Center': return <CommandCenter operations={operations} setOperations={setOperations} workspace={workspace} setWorkspace={setWorkspace} />
      case 'Organization': return <Organization />
      case 'Live Agents': return <LiveAgents operations={operations} />
      case 'Task Manager': return <TaskManager operations={operations} onStatusChange={updateTaskStatus} />
      case 'Projects': return <Projects operations={operations} />
      case 'Workflow Board': return <WorkflowBoard operations={operations} onStatusChange={updateTaskStatus} />
      case 'Approvals': return <Approvals operations={operations} />
      case 'Deliverables': return <Deliverables operations={operations} onExportReport={exportReport} />
      case 'Analytics': return <Analytics operations={operations} />
      case 'Settings': return <Settings workspace={workspace} onSelectWorkspace={chooseWorkspace} onExportData={exportAllData} onResetData={resetData} />
      default: return <Overview operations={operations} onGenerateReport={generateReport} onStatusChange={updateTaskStatus} />
    }
  })()

  return <div className="app-shell"><Sidebar page={page} setPage={setPage} open={sidebarOpen} setOpen={setSidebarOpen} /><main><Topbar page={page} setOpen={setSidebarOpen} /><div className="content">{(dataError || saveError) && <div className="notice error"><CircleAlert size={16} />{dataError || saveError}{dataError && <button onClick={exportAllData}>Download current data</button>}</div>}{content}</div></main></div>
}

export default App
