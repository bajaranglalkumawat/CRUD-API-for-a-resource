const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('agentOS', {
  platform: process.platform,
  version: '1.0.0',
})
