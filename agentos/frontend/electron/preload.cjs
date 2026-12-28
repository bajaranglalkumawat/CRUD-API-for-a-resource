const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('agentOS', {
  platform: process.platform,
  version: '1.0.0',
  getWorkspace: () => ipcRenderer.invoke('agentos:get-workspace'),
  selectWorkspace: () => ipcRenderer.invoke('agentos:select-workspace'),
  checkOllama: () => ipcRenderer.invoke('agentos:check-ollama'),
  listWorkspaceFiles: () => ipcRenderer.invoke('agentos:list-workspace-files'),
  listProjectChecks: () => ipcRenderer.invoke('agentos:list-project-checks'),
  runProjectCheck: script => ipcRenderer.invoke('agentos:run-project-check', script),
  createPlan: command => ipcRenderer.invoke('agentos:create-plan', command),
  proposeChanges: input => ipcRenderer.invoke('agentos:propose-changes', input),
  applyChanges: proposalId => ipcRenderer.invoke('agentos:apply-changes', proposalId),
})
