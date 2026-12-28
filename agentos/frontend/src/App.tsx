import { useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Activity, BarChart3, Bell, Bot, BriefcaseBusiness, Check, CheckCircle2,
  ChevronDown, CircleAlert, Clock3, Command, FileCheck2, FolderKanban,
  LayoutDashboard, Menu, Search, Settings as SettingsIcon, SlidersHorizontal, Users,
  Workflow, X, Zap, Building2, DollarSign, Megaphone, Database,
  MonitorCog, Send, ArrowUpRight, Download, Sparkles, Inbox
} from 'lucide-react'

type Page = 'Overview' | 'AI Command Center' | 'Organization' | 'Live Agents' | 'Task Manager' | 'Projects' | 'Workflow Board' | 'Approvals' | 'Deliverables' | 'Analytics' | 'Settings'
type Status = 'Online' | 'Working' | 'Idle' | 'Offline'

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

const departments = [
  { name: 'Sales', head: 'Sales Director AI', count: 4, icon: Users, color: '#3B82F6' },
  { name: 'Marketing', head: 'Marketing Director AI', count: 4, icon: Megaphone, color: '#A855F7' },
  { name: 'CRM', head: 'CRM Director AI', count: 4, icon: Database, color: '#14B8A6' },
  { name: 'Technology', head: 'CTO AI', count: 6, icon: MonitorCog, color: '#6366F1' },
  { name: 'Operations', head: 'Operations Director AI', count: 4, icon: SlidersHorizontal, color: '#F59E0B' },
  { name: 'Finance', head: 'Finance Director AI', count: 3, icon: DollarSign, color: '#10B981' },
]

const agents = [
  { name: 'Architect Nova', department: 'Technology', role: 'Software Architect', status: 'Working' as Status, task: 'System architecture review', progress: 78, activity: '3 min ago' },
  { name: 'Code Pilot', department: 'Technology', role: 'Backend Developer', status: 'Working' as Status, task: 'API service prototype', progress: 64, activity: '5 min ago' },
  { name: 'Pixel Sage', department: 'Technology', role: 'Frontend Developer', status: 'Online' as Status, task: 'Dashboard components', progress: 92, activity: '8 min ago' },
  { name: 'Lead Hunter', department: 'Sales', role: 'Lead Researcher', status: 'Working' as Status, task: 'Prospect discovery', progress: 51, activity: '11 min ago' },
  { name: 'Outreach Pro', department: 'Sales', role: 'Outreach Assistant', status: 'Idle' as Status, task: 'Waiting for approval', progress: 100, activity: '18 min ago' },
  { name: 'SEO Sentinel', department: 'Marketing', role: 'SEO Specialist', status: 'Online' as Status, task: 'Keyword research', progress: 73, activity: '21 min ago' },
  { name: 'Follow-up AI', department: 'CRM', role: 'Follow-up Agent', status: 'Working' as Status, task: 'Contact sequence draft', progress: 46, activity: '24 min ago' },
  { name: 'Cost Analyst', department: 'Finance', role: 'Cost Analyst', status: 'Offline' as Status, task: 'No active assignment', progress: 0, activity: '1 hr ago' },
]

const tasksSeed = [
  { title: 'Prepare enterprise lead list', department: 'Sales', agent: 'Lead Hunter', priority: 'High', status: 'In Progress', due: 'Today' },
  { title: 'Review product architecture', department: 'Technology', agent: 'Architect Nova', priority: 'High', status: 'Review', due: 'Today' },
  { title: 'Draft Q1 content calendar', department: 'Marketing', agent: 'Content Writer', priority: 'Medium', status: 'Assigned', due: 'Dec 30' },
  { title: 'QA authentication prototype', department: 'Technology', agent: 'QA Tester', priority: 'High', status: 'Backlog', due: 'Jan 2' },
  { title: 'Reconcile sample expenses', department: 'Finance', agent: 'Expense Tracker', priority: 'Low', status: 'Completed', due: 'Dec 27' },
  { title: 'Summarize CRM data quality', department: 'CRM', agent: 'CRM Analyst', priority: 'Medium', status: 'In Progress', due: 'Dec 29' },
  { title: 'Create project status report', department: 'Operations', agent: 'Report Generator', priority: 'Medium', status: 'Review', due: 'Dec 28' },
]

const initialApprovals = [
  { id: 1, action: 'Publish 5 social media posts', agent: 'Social Media Manager', reason: 'Weekly campaign content is ready for scheduled publishing.', date: 'Dec 28, 10:24 AM', status: 'Pending' },
  { id: 2, action: 'Export qualified lead list', agent: 'Lead Qualification Agent', reason: 'Review and export requires founder confirmation before use.', date: 'Dec 28, 9:42 AM', status: 'Pending' },
  { id: 3, action: 'Update deployment configuration', agent: 'DevOps Agent', reason: 'Infrastructure settings are ready for a staged environment update.', date: 'Dec 27, 4:18 PM', status: 'Pending' },
]

const sidebarSpecialists: Record<string, string[]> = {
  Technology: ['Software Architect', 'Frontend Developer', 'Backend Developer', 'Database Engineer', 'QA Tester', 'DevOps Agent'],
  Sales: ['Lead Researcher', 'Lead Qualification Agent', 'Email Writer', 'Outreach Assistant'],
  Marketing: ['SEO Specialist', 'Content Writer', 'Social Media Manager', 'Ads Researcher'],
  CRM: ['Data Entry Agent', 'Lead Manager', 'Follow-up Agent', 'CRM Analyst'],
  Operations: ['Task Coordinator', 'Quality Reviewer', 'Documentation Agent', 'Report Generator'],
  Finance: ['Expense Tracker', 'Cost Analyst', 'Invoice Assistant'],
}

function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase().replace(' ', '-')
  return <span className={`status-badge ${key}`}><span className="status-dot" />{status}</span>
}

function StatCard({ label, value, icon: Icon, trend, tone }: { label: string; value: number | string; icon: LucideIcon; trend: string; tone: 'blue' | 'green' | 'orange' | 'purple' | 'red' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong></div>
      <span className={`trend ${tone}`}>{trend}</span>
    </div>
  )
}

function Sidebar({ page, setPage, open, setOpen }: { page: Page; setPage: (page: Page) => void; open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <>
      {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Zap size={19} fill="currentColor" /></div><div><strong>AgentOS</strong><span>OPERATING SYSTEM</span></div></div>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={page === label ? 'active' : ''} onClick={() => { setPage(label); setOpen(false) }}>
              <Icon size={18} /><span>{label}</span>
              {label === 'Approvals' && <b className="nav-count">3</b>}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="online-row"><span className="status-dot" /><span>System Operational</span></div>
          <div className="founder"><div className="avatar">BK</div><div><strong>Founder</strong><span>Administrator</span></div><ChevronDown size={15} /></div>
        </div>
      </aside>
    </>
  )
}

function Topbar({ page, setOpen }: { page: Page; setOpen: (open: boolean) => void }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
      <div><span className="breadcrumb">AgentOS / <b>{page}</b></span></div>
      <div className="top-actions">
        <button className="icon-button" aria-label="Search"><Search size={18} /></button>
        <button className="icon-button notification" aria-label="Notifications"><Bell size={18} /><i /></button>
      </div>
    </header>
  )
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function AgentCard({ agent }: { agent: typeof agents[number] }) {
  return (
    <div className="agent-card">
      <div className="agent-card-head"><div className="agent-avatar">{agent.name.split(' ').map(x => x[0]).join('')}</div><StatusBadge status={agent.status} /></div>
      <h3>{agent.name}</h3><p>{agent.role}</p>
      <div className="agent-meta"><span>{agent.department}</span><span>{agent.activity}</span></div>
      <div className="task-line"><span>Assigned: {agent.task}</span><strong>{agent.progress}%</strong></div>
      <div className="progress-track"><div style={{ width: `${agent.progress}%` }} /></div>
    </div>
  )
}

function DepartmentCard({ department }: { department: typeof departments[number] }) {
  const Icon = department.icon
  const specialists = sidebarSpecialists[department.name] || []
  return (
    <div className="department-card">
      <div className="department-head"><div className="department-icon" style={{ background: `${department.color}18`, color: department.color }}><Icon size={20} /></div><div><h3>{department.name}</h3><p>{department.head}</p></div><StatusBadge status="Online" /></div>
      <div className="specialist-list">{specialists.map(name => <span key={name}><Bot size={13} />{name}</span>)}</div>
      <div className="department-foot"><span>{department.count} specialist agents</span><button>View <ArrowUpRight size={13} /></button></div>
    </div>
  )
}

function ActivityFeed({ compact = false }: { compact?: boolean }) {
  const items = [
    { icon: CheckCircle2, tone: 'green', title: 'Task completed', text: 'Expense reconciliation report', time: '12 min ago' },
    { icon: Bot, tone: 'blue', title: 'Agent status changed', text: 'Architect Nova started system review', time: '28 min ago' },
    { icon: FileCheck2, tone: 'orange', title: 'Approval requested', text: 'Social post publishing request', time: '44 min ago' },
    { icon: Workflow, tone: 'purple', title: 'Workflow updated', text: 'Enterprise launch moved to review', time: '1 hr ago' },
  ]
  return <div className={`activity-feed ${compact ? 'compact' : ''}`}>{items.map(({ icon: Icon, tone, title, text, time }) => (
    <div className="activity-row" key={title}><div className={`activity-icon ${tone}`}><Icon size={15} /></div><div><strong>{title}</strong><span>{text}</span></div><time>{time}</time></div>
  ))}</div>
}

function TaskTable({ data }: { data: typeof tasksSeed }) {
  return (
    <div className="table-wrap"><table><thead><tr><th>Task</th><th>Department</th><th>Assigned Agent</th><th>Priority</th><th>Status</th><th>Due</th></tr></thead><tbody>
      {data.length ? data.map(task => <tr key={task.title}><td><strong>{task.title}</strong></td><td>{task.department}</td><td>{task.agent}</td><td><StatusBadge status={task.priority} /></td><td><StatusBadge status={task.status} /></td><td>{task.due}</td></tr>) :
        <tr><td colSpan={6}><div className="empty-state"><Search size={24} /><strong>No tasks found</strong><span>Try changing your search or filters.</span></div></td></tr>}
    </tbody></table></div>
  )
}

function CommandInput({ onSubmit }: { onSubmit: (command: string) => void }) {
  const [value, setValue] = useState('')
  const submit = () => { if (value.trim()) { onSubmit(value.trim()); setValue('') } }
  return (
    <div className="command-input">
      <Sparkles size={20} />
      <input value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder="Tell AgentOS what needs to be done..." />
      <button onClick={submit} disabled={!value.trim()}><Send size={16} />Create demo preview</button>
    </div>
  )
}

function ApprovalCard({ approval, onDecision }: { approval: typeof initialApprovals[number]; onDecision: (id: number, status: 'Approved' | 'Rejected') => void }) {
  return (
    <div className="approval-card">
      <div className="approval-top"><div className="approval-icon"><FileCheck2 size={18} /></div><StatusBadge status={approval.status} /></div>
      <h3>{approval.action}</h3><p className="approval-reason">{approval.reason}</p>
      <div className="approval-meta"><span><Bot size={14} />{approval.agent}</span><time>{approval.date}</time></div>
      {approval.status === 'Pending' ? <div className="approval-actions"><button className="reject" onClick={() => onDecision(approval.id, 'Rejected')}><X size={15} />Reject</button><button className="approve" onClick={() => onDecision(approval.id, 'Approved')}><Check size={15} />Approve</button></div> :
        <div className={`decision ${approval.status.toLowerCase()}`}>{approval.status === 'Approved' ? <CheckCircle2 size={15} /> : <X size={15} />}Demo state updated: {approval.status}</div>}
    </div>
  )
}

function Overview() {
  const stats = [
    { label: 'Total Departments', value: 6, icon: Building2, trend: 'All configured', tone: 'blue' as const },
    { label: 'Registered Agents', value: 25, icon: Bot, trend: '+3 this week', tone: 'purple' as const },
    { label: 'Active Agents', value: 18, icon: Activity, trend: '72% active', tone: 'green' as const },
    { label: 'Pending Tasks', value: 14, icon: Clock3, trend: 'Needs review', tone: 'orange' as const },
  ]
  return <>
    <PageHeader title="Good morning, Founder" subtitle="Here is what is happening across AgentOS today." action={<button className="secondary-button"><Download size={16} />Export report</button>} />
    <div className="stat-grid">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>
    <div className="overview-grid">
      <section className="panel department-overview"><div className="panel-title"><div><h2>Department overview</h2><p>6 departments connected</p></div><button>View all</button></div><div className="department-mini-grid">{departments.map(d => { const Icon=d.icon; return <div className="department-mini" key={d.name}><div style={{ color:d.color }}><Icon size={17} /></div><strong>{d.name}</strong><span>{d.count} agents</span></div> })}</div></section>
      <section className="panel task-distribution"><div className="panel-title"><div><h2>Task distribution</h2><p>Current workload</p></div></div><div className="donut"><div><strong>52</strong><span>Total</span></div></div><div className="distribution-list"><span><i className="blue" />In Progress <b>18</b></span><span><i className="purple" />Assigned <b>14</b></span><span><i className="green" />Completed <b>12</b></span><span><i className="orange" />Review <b>8</b></span></div></section>
    </div>
    <div className="overview-bottom"><section className="panel"><div className="panel-title"><div><h2>Recent activity</h2><p>Latest system events</p></div></div><ActivityFeed compact /></section><section className="panel"><div className="panel-title"><div><h2>Recent projects</h2><p>Active and completed initiatives</p></div></div><div className="project-list">{[{n:'Enterprise AI Platform',d:'Technology',p:78},{n:'Q1 Growth Campaign',d:'Marketing',p:64},{n:'Sales Pipeline Expansion',d:'Sales',p:92}].map(p => <div className="project-row" key={p.n}><div className="project-icon"><FolderKanban size={16}/></div><div><strong>{p.n}</strong><span>{p.d}</span></div><div className="project-progress"><b>{p.p}%</b><div><i style={{width:`${p.p}%`}} /></div></div></div>)}</div></section></div>
  </>
}

function CommandCenter() {
  const [history, setHistory] = useState<string[]>([])
  const [preview, setPreview] = useState<{ command: string; items: string[] } | null>(null)
  const submit = (command: string) => {
    setHistory(h => [command, ...h])
    setPreview({ command, items: ['Create a local task preview', 'Identify relevant demo departments', 'Prepare founder approval request', 'Save preview only — no agents or external services started'] })
  }
  return <>
    <PageHeader title="AI Command Center" subtitle="Describe work for a local demo preview. No live execution." />
    <section className="command-hero"><div className="command-glow"><Sparkles size={22} /></div><h2>What should AgentOS do?</h2><p>Commands create demo previews only. Ollama and agent execution are not connected.</p><CommandInput onSubmit={submit} /></section>
    <div className="command-grid"><section className="panel"><div className="panel-title"><div><h2>Example commands</h2><p>Try a demo instruction</p></div></div><div className="example-list">{['Build a go-to-market plan for a SaaS product','Prepare a weekly operations status report','Analyze sales leads and create an outreach plan','Create a frontend architecture checklist'].map((c,i)=><button key={c} onClick={()=>submit(c)}><span>{i+1}</span><p>{c}</p><ArrowUpRight size={15}/></button>)}</div></section>
      <section className="panel"><div className="panel-title"><div><h2>Command preview</h2><p>Local demo state</p></div>{preview && <span className="demo-badge">DEMO</span>}</div>{preview ? <div className="preview-box"><strong>{preview.command}</strong><ul>{preview.items.map(x=><li key={x}><CheckCircle2 size={14}/>{x}</li>)}</ul></div> : <div className="empty-state tall"><Inbox size={28}/><strong>No preview yet</strong><span>Submit a command to create a local preview.</span></div>}</section>
    </div>
    {history.length > 0 && <section className="panel history-panel"><div className="panel-title"><div><h2>Command history</h2><p>Saved in this session</p></div></div>{history.map((h,i)=><div className="history-row" key={`${h}-${i}`}><span><Clock3 size={14}/>{new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span><strong>{h}</strong><StatusBadge status="Demo" /></div>)}</section>}
  </>
}

function Organization() {
  return <><PageHeader title="Organization" subtitle="AgentOS hierarchy and department structure." /><div className="hierarchy"><div className="hierarchy-node founder-node"><div className="hierarchy-avatar">BK</div><strong>Founder</strong><span>Account owner</span></div><div className="hierarchy-line"><i /><ArrowDown /></div><div className="hierarchy-node main-node"><Zap size={18}/><div><strong>Main Head AI</strong><span>Chief AI Officer</span></div></div><div className="hierarchy-line"><i /></div><div className="hierarchy-node pm-node"><BriefcaseBusiness size={18}/><div><strong>Project Manager AI</strong><span>Program coordination</span></div></div></div><div className="organization-grid">{departments.map(d=><DepartmentCard key={d.name} department={d}/>)}</div></>
}

function ArrowDown() { return <span className="arrow-down">↓</span> }

function LiveAgents() {
  const [query,setQuery]=useState('')
  const [department,setDepartment]=useState('All')
  const filtered=agents.filter(a=>(department==='All'||a.department===department)&&`${a.name} ${a.role}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeader title="Live Agents" subtitle="Monitor demo agent activity across departments." action={<span className="demo-badge">DEMO</span>} /><div className="filter-bar"><div className="search-field"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search agents..." /></div><select value={department} onChange={e=>setDepartment(e.target.value)}><option>All</option>{departments.map(d=><option key={d.name}>{d.name}</option>)}</select></div>{filtered.length?<div className="agent-grid">{filtered.map(a=><AgentCard key={a.name} agent={a}/>)}</div>:<div className="empty-state tall"><Bot size={28}/><strong>No agents found</strong><span>Try another department or search.</span></div>}</>
}

function TaskManager() {
  const [query,setQuery]=useState('')
  const [department,setDepartment]=useState('All')
  const [status,setStatus]=useState('All')
  const data=useMemo(()=>tasksSeed.filter(t=>(department==='All'||t.department===department)&&(status==='All'||t.status===status)&&`${t.title} ${t.agent}`.toLowerCase().includes(query.toLowerCase())),[query,department,status])
  return <><PageHeader title="Task Manager" subtitle="Search and filter the local task registry." action={<button className="secondary-button"><SlidersHorizontal size={16}/>Add filter</button>} /><div className="filter-bar"><div className="search-field"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks or agents..." /></div><select value={department} onChange={e=>setDepartment(e.target.value)}><option>All</option>{departments.map(d=><option key={d.name}>{d.name}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{['Backlog','Assigned','In Progress','Review','Completed'].map(s=><option key={s}>{s}</option>)}</select></div><section className="panel"><TaskTable data={data}/></section></>
}

function Projects() {
  const projects=[{name:'Enterprise AI Platform',dept:'Technology',status:'In Progress',progress:78},{name:'Q1 Growth Campaign',dept:'Marketing',status:'Review',progress:64},{name:'Sales Pipeline Expansion',dept:'Sales',status:'Assigned',progress:92},{name:'Operations Playbook',dept:'Operations',status:'Completed',progress:100}]
  return <><PageHeader title="Projects" subtitle="Demo projects and initiative status." action={<button className="primary-button"><FolderKanban size={16}/>New demo project</button>} /><div className="project-grid">{projects.map(p=><section className="project-card" key={p.name}><div className="project-card-head"><div className="project-icon"><FolderKanban size={18}/></div><StatusBadge status={p.status}/></div><h3>{p.name}</h3><p>{p.dept} Department</p><div className="task-line"><span>Progress</span><strong>{p.progress}%</strong></div><div className="progress-track"><div style={{width:`${p.progress}%`}}/></div></section>)}</div></>
}

function WorkflowBoard() {
  const columns=[{name:'Backlog',tasks:[tasksSeed[3]]},{name:'Assigned',tasks:[tasksSeed[2]]},{name:'In Progress',tasks:[tasksSeed[0],tasksSeed[5]]},{name:'Review',tasks:[tasksSeed[1],tasksSeed[6]]},{name:'Completed',tasks:[tasksSeed[4]]}]
  return <><PageHeader title="Workflow Board" subtitle="Demo Kanban board for cross-department work." /><div className="kanban">{columns.map(col=><section className="kanban-column" key={col.name}><div className="kanban-head"><strong>{col.name}</strong><span>{col.tasks.length}</span></div>{col.tasks.map(t=><div className="kanban-card" key={t.title}><div><StatusBadge status={t.priority}/><button aria-label="More options">•••</button></div><h3>{t.title}</h3><p>{t.department}</p><div><span>{t.agent}</span><time>{t.due}</time></div></div>)}<button className="add-task">+ Add task</button></section>)}</div></>
}

function Approvals() {
  const [approvals,setApprovals]=useState(initialApprovals)
  const decision=(id:number,status:'Approved'|'Rejected')=>setApprovals(a=>a.map(item=>item.id===id?{...item,status}:item))
  return <><PageHeader title="Approvals" subtitle="Review demo requests. Changes remain local." /><div className="approval-grid">{approvals.map(a=><ApprovalCard key={a.id} approval={a} onDecision={decision}/>)}</div></>
}

function Deliverables() {
  const items=[
    {title:'Q1 Growth Strategy',type:'Marketing Plan',dept:'Marketing',date:'Dec 28',icon:Megaphone},
    {title:'Qualified Leads — Sample',type:'Lead Research',dept:'Sales',date:'Dec 27',icon:Users},
    {title:'Platform Architecture',type:'Code / Architecture',dept:'Technology',date:'Dec 26',icon:MonitorCog},
    {title:'Operations Status Report',type:'Report',dept:'Operations',date:'Dec 25',icon:FileCheck2},
  ]
  return <><PageHeader title="Deliverables" subtitle="Sample outputs for demo purposes." action={<span className="demo-badge">DEMO</span>} /><div className="deliverable-grid">{items.map(({title,type,dept,date,icon:Icon})=><article className="deliverable-card" key={title}><div className="deliverable-preview"><Icon size={34}/><span>DEMO</span></div><h3>{title}</h3><p>{type}</p><div><span>{dept}</span><time>{date}</time></div><button><Download size={15}/>Preview</button></article>)}</div></>
}

function Analytics() {
  const bars=[58,72,46,84,68,92,76]
  return <><PageHeader title="Analytics" subtitle="Demo performance and activity metrics." /><div className="stat-grid"><StatCard label="Tasks Completed" value={52} icon={CheckCircle2} trend="+18% this month" tone="green"/><StatCard label="Agent Utilization" value="72%" icon={Activity} trend="+6% this week" tone="blue"/><StatCard label="Approval Time" value="1.8h" icon={Clock3} trend="-12 min" tone="purple"/><StatCard label="Failed Tasks" value={3} icon={CircleAlert} trend="-2 this month" tone="red"/></div><div className="analytics-grid"><section className="panel chart-panel"><div className="panel-title"><div><h2>Weekly agent activity</h2><p>Demo activity volume</p></div><select><option>Last 7 days</option></select></div><div className="bar-chart">{bars.map((b,i)=><div key={i}><span style={{height:`${b}%`}}/><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small></div>)}</div></section><section className="panel"><div className="panel-title"><div><h2>Department workload</h2><p>Task share</p></div></div><div className="workload">{departments.map(d=><div key={d.name}><span>{d.name}</span><div><i style={{width:`${[88,74,68,92,62,54][departments.indexOf(d)]}%`,background:d.color}}/></div><b>{[88,74,68,92,62,54][departments.indexOf(d)]}%</b></div>)}</div></section></div></>
}

function Settings() {
  const [notifications,setNotifications]=useState(true)
  const [approvals,setApprovals]=useState(true)
  return <><PageHeader title="Settings" subtitle="Configure the local AgentOS demo." /><div className="settings-grid"><section className="panel settings-panel"><h2>Workspace</h2><div className="settings-row"><div><strong>Workspace name</strong><span>AgentOS Demo Company</span></div><button>Edit</button></div><div className="settings-row"><div><strong>Environment</strong><span>Local demo / No external connections</span></div><StatusBadge status="Demo"/></div></section><section className="panel settings-panel"><h2>Notifications</h2><label className="toggle-row"><div><strong>System notifications</strong><span>Show local activity alerts</span></div><button className={`toggle ${notifications?'on':''}`} onClick={()=>setNotifications(!notifications)}><i/></button></label><label className="toggle-row"><div><strong>Approval reminders</strong><span>Highlight pending demo approvals</span></div><button className={`toggle ${approvals?'on':''}`} onClick={()=>setApprovals(!approvals)}><i/></button></label></section></div></>
}

function App() {
  const [page,setPage]=useState<Page>('Overview')
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const render=()=>{switch(page){case 'AI Command Center':return <CommandCenter/>;case 'Organization':return <Organization/>;case 'Live Agents':return <LiveAgents/>;case 'Task Manager':return <TaskManager/>;case 'Projects':return <Projects/>;case 'Workflow Board':return <WorkflowBoard/>;case 'Approvals':return <Approvals/>;case 'Deliverables':return <Deliverables/>;case 'Analytics':return <Analytics/>;case 'Settings':return <Settings/>;default:return <Overview/>}}
  return <div className="app-shell"><Sidebar page={page} setPage={setPage} open={sidebarOpen} setOpen={setSidebarOpen}/><main><Topbar page={page} setOpen={setSidebarOpen}/><div className="content">{render()}</div></main></div>
}

export default App
