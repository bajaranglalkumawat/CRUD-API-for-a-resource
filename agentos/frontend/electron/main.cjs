const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const fs = require('fs')
const path = require('path')
const localAgent = require('./local-agent.cjs')

const settingsPath = () => path.join(app.getPath('userData'), 'settings.json')
let selectedWorkspace = null
let workspaceLoadError = null

function loadWorkspace() {
  const file = settingsPath()
  if (!fs.existsSync(file)) return
  const settings = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (typeof settings.workspace !== 'string') throw new Error('Saved workspace settings are invalid.')
  try {
    selectedWorkspace = localAgent.validateWorkspace(settings.workspace)
  } catch (error) {
    workspaceLoadError = `Previously selected project folder is unavailable: ${error.message}`
  }
}

function registerAgentHandlers() {
  ipcMain.handle('agentos:get-workspace', () => ({
    path: selectedWorkspace,
    error: workspaceLoadError,
  }))

  ipcMain.handle('agentos:select-workspace', async event => {
    const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
      title: 'Select a web development project folder',
      properties: ['openDirectory'],
    })
    if (result.canceled || result.filePaths.length === 0) return { path: selectedWorkspace }

    selectedWorkspace = localAgent.validateWorkspace(result.filePaths[0])
    workspaceLoadError = null
    fs.mkdirSync(path.dirname(settingsPath()), { recursive: true })
    fs.writeFileSync(settingsPath(), JSON.stringify({ workspace: selectedWorkspace }, null, 2), 'utf8')
    return { path: selectedWorkspace }
  })

  ipcMain.handle('agentos:check-ollama', () => localAgent.checkOllama())
  ipcMain.handle('agentos:list-workspace-files', () => {
    const root = localAgent.validateWorkspace(selectedWorkspace)
    return localAgent.listWorkspaceFiles(root)
  })
  ipcMain.handle('agentos:list-project-checks', () =>
    localAgent.listProjectChecks(selectedWorkspace),
  )
  ipcMain.handle('agentos:run-project-check', (event, script) =>
    localAgent.runProjectCheck(
      script,
      selectedWorkspace,
      dialog,
      BrowserWindow.fromWebContents(event.sender),
    ),
  )
  ipcMain.handle('agentos:create-plan', (_event, command) =>
    localAgent.createPlan(command, selectedWorkspace),
  )
  ipcMain.handle('agentos:propose-changes', (_event, input) =>
    localAgent.proposeChanges(input?.task, input?.filePaths, selectedWorkspace),
  )
  ipcMain.handle('agentos:apply-changes', (event, proposalId) =>
    localAgent.applyChanges(
      proposalId,
      selectedWorkspace,
      dialog,
      BrowserWindow.fromWebContents(event.sender),
    ),
  )
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#0B0F19',
    title: 'AgentOS',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  })

  if (!app.isPackaged) {
    win.loadURL('http://127.0.0.1:5173')
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  loadWorkspace()
  registerAgentHandlers()
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
