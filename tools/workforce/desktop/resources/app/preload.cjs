const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('workforce', Object.freeze({
  snapshot: () => ipcRenderer.invoke('workforce:snapshot'),
  preview: (value) => ipcRenderer.invoke('workforce:preview', value),
  start: (value) => ipcRenderer.invoke('workforce:start', value),
  control: (action) => ipcRenderer.invoke('workforce:control', action),
  saveProviders: (settings) => ipcRenderer.invoke('workforce:provider-settings', settings),
  probeProvider: (id) => ipcRenderer.invoke('workforce:provider-check', id),
  checkCustomProvider: input => ipcRenderer.invoke('workforce:custom-provider-check', input),
  saveCustomProvider: input => ipcRenderer.invoke('workforce:custom-provider-save', input),
  providerCredential: (action) => ipcRenderer.invoke('workforce:provider-credential', action),
  profile: (id) => ipcRenderer.invoke('workforce:profile', id),
  details: (id) => ipcRenderer.invoke('workforce:details', id),
  openEvidence: (id) => ipcRenderer.invoke('workforce:open-evidence', id),
}));
