interface WorkspaceInfo {
  path: string | null
  error?: string | null
}

interface WorkspaceFile {
  path: string
}

interface PlannedWork {
  summary: string
  tasks: Array<{
    title: string
    department: string
    role: string
    priority: 'Low' | 'Medium' | 'High'
    description: string
    acceptanceCriteria: string[]
  }>
}

interface CodeProposal {
  id: string
  summary: string
  changes: Array<{
    path: string
    reason: string
    oldContent: string
    newContent: string
  }>
}

interface Window {
  agentOS?: {
    platform: string
    version: string
    getWorkspace: () => Promise<WorkspaceInfo>
    selectWorkspace: () => Promise<WorkspaceInfo>
    checkOllama: () => Promise<{ model: string; installed: boolean; models: string[] }>
    listWorkspaceFiles: () => Promise<WorkspaceFile[]>
    listProjectChecks: () => Promise<string[]>
    runProjectCheck: (script: string) => Promise<{
      cancelled: boolean
      success: boolean
      exitCode?: number | null
      signal?: string | null
      output: string
    }>
    createPlan: (command: string) => Promise<PlannedWork>
    proposeChanges: (input: { task: string; filePaths: string[] }) => Promise<CodeProposal>
    applyChanges: (proposalId: string) => Promise<{ applied: boolean; paths: string[] }>
  }
}
