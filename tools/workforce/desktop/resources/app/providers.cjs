const path = require('node:path');
const fs = require('node:fs');
const { execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const http = require('node:http');

const LOCAL_MODELS = Object.freeze(['qwen2.5-coder:14b', 'qwen2.5-coder:7b', 'qwen3:4b']);
const CLOUD_MODELS = Object.freeze(['@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.2-3b-instruct']);
const ACCOUNT = /^[a-f0-9]{32}$/;
const COPILOT_MAX_AIC = 30;
const LOCAL_API_PATHS = new Map([['ollama', '/api/tags'], ['openai', '/v1/models']]);
const CUSTOM_PROVIDER_LIMIT = 16;
const MODEL_LIST_BYTES = 1024 * 1024;
const CUSTOM_ID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const CUSTOM_MODEL = /^[a-z0-9][a-z0-9._:/@+ -]{0,199}$/i;

function customEndpoint(input) {
  if (!LOCAL_API_PATHS.has(input?.api)) throw new Error('Select a supported local API type.');
  if (!Number.isInteger(input.port) || input.port < 1 || input.port > 65535) {
    throw new Error('Enter a local port between 1 and 65535.');
  }
  return { api: input.api, port: input.port };
}

function customProvider(input) {
  const endpoint = customEndpoint(input);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 60 || /[\x00-\x1f\x7f]/.test(name)) throw new Error('Enter a provider name of up to 60 characters.');
  if (typeof input.model !== 'string' || !CUSTOM_MODEL.test(input.model) || input.model !== input.model.trim()) {
    throw new Error('Select an available model.');
  }
  if (input.id != null && (typeof input.id !== 'string' || !CUSTOM_ID.test(input.id))) {
    throw new Error('Invalid saved provider.');
  }
  return { id: input.id ?? null, name, ...endpoint, model: input.model };
}

async function localModelList(input) {
  const { api, port } = customEndpoint(input);
  let response;
  try {
    response = await new Promise((resolve, reject) => {
      http.get({ hostname: '127.0.0.1', port, path: LOCAL_API_PATHS.get(api), agent: false,
        headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) }, resolve).once('error', reject);
    });
  } catch {
    throw new Error('Could not reach the local server. Start it and check the port.');
  }
  if (response.statusCode !== 200) {
    response.destroy();
    throw new Error('The server did not return a model list. Check the API type and any local authentication settings.');
  }
  let payload;
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response) {
      bytes += chunk.length;
      if (bytes > MODEL_LIST_BYTES) throw new Error('Model list too large.');
      chunks.push(chunk);
    }
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('Could not read the model list. Check the API type and try again.');
  }
  const rows = api === 'ollama' ? payload?.models : payload?.data;
  if (!Array.isArray(rows)) throw new Error('The server returned an unexpected model list. Check the API type.');
  const models = new Set();
  for (const row of rows) {
    const id = api === 'ollama' ? row?.name : row?.id;
    if (typeof id === 'string' && CUSTOM_MODEL.test(id) && id === id.trim()) models.add(id);
    if (models.size >= 200) break;
  }
  if (!models.size) throw new Error('The server responded, but it has no models available.');
  return [...models];
}

function normalize(value = {}) {
  if (value?.version !== 1 || typeof value.ollama?.enabled !== 'boolean' ||
      !LOCAL_MODELS.includes(value.ollama.model) || !Array.isArray(value.ollama.allowed) ||
      !value.ollama.allowed.includes(value.ollama.model) || value.ollama.allowed.some(model => !LOCAL_MODELS.includes(model)) ||
      new Set(value.ollama.allowed).size !== value.ollama.allowed.length ||
      !CLOUD_MODELS.includes(value.cloudflare?.model) ||
      typeof value.cloudflare.account !== 'string' || (value.cloudflare.account && !ACCOUNT.test(value.cloudflare.account))) {
    throw new Error('Provider settings are invalid. Restore defaults to resume local inference.');
  }
  return { version: 1, ollama: { enabled: value.ollama.enabled, model: value.ollama.model, allowed: [...value.ollama.allowed] },
    cloudflare: { account: value.cloudflare.account, model: value.cloudflare.model } };
}

function defaults() {
  return { version: 1, ollama: { enabled: true, allowed: [...LOCAL_MODELS], model: LOCAL_MODELS[0] },
    cloudflare: { account: '', model: CLOUD_MODELS[0] } };
}

class Providers {
  constructor(root, python) {
    this.file = path.join(root, 'data', 'providers.json');
    this.customFile = path.join(root, 'data', 'custom-providers.json');
    this.python = python;
    this.helper = path.join(root, 'engine', 'provider_vault.py');
    this.pendingVaultChange = false;
  }

  load() {
    try {
      return { policy: normalize(JSON.parse(fs.readFileSync(this.file, 'utf8'))) };
    } catch (error) {
      if (error.code === 'ENOENT') return { policy: defaults() };
      const policy = defaults();
      policy.ollama.enabled = false;
      return { policy, warning: 'Provider settings could not be read. Local inference is disabled until you save valid settings.' };
    }
  }

  save(input) {
    if (this.pendingVaultChange) throw new Error('Finish the credential operation before changing provider settings.');
    // The renderer cannot configure external egress or manufacture eligibility.
    if (input?.cloudflare?.enabled === true || input?.cloudflare?.eligible === true ||
        input?.cloudflare?.token !== undefined || input?.cloudflare?.endpoint !== undefined) {
      throw new Error('Cloudflare inference is locked pending eligibility verification.');
    }
    const policy = normalize(input);
    const temp = this.file + '.' + process.pid + '.tmp';
    fs.writeFileSync(temp, JSON.stringify(policy, null, 2) + '\n', 'utf8');
    fs.renameSync(temp, this.file);
    return policy;
  }

  loadCustom() {
    try {
      const stored = JSON.parse(fs.readFileSync(this.customFile, 'utf8'));
      if (stored.version !== 1 || !Array.isArray(stored.entries) || stored.entries.length > CUSTOM_PROVIDER_LIMIT) {
        throw new Error('Invalid custom provider data.');
      }
      const entries = stored.entries.map(customProvider);
      if (entries.some(entry => !entry.id) || new Set(entries.map(entry => entry.id)).size !== entries.length) {
        throw new Error('Invalid custom provider IDs.');
      }
      return { entries };
    } catch (error) {
      if (error.code === 'ENOENT') return { entries: [] };
      return { entries: [], warning: 'Saved custom providers could not be read. Existing settings have been kept.' };
    }
  }

  checkCustom(input) {
    return localModelList(input);
  }

  saveCustom(input) {
    const entry = customProvider(input);
    const { entries, warning } = this.loadCustom();
    if (warning) throw new Error(warning);
    if (entries.some(other => other.id !== entry.id && other.name.toLowerCase() === entry.name.toLowerCase())) {
      throw new Error('A custom provider with that name already exists.');
    }
    if (entry.id) {
      const index = entries.findIndex(other => other.id === entry.id);
      if (index === -1) throw new Error('This provider is no longer available.');
      entries[index] = entry;
    } else {
      if (entries.length === CUSTOM_PROVIDER_LIMIT) throw new Error('All 16 custom provider slots are in use.');
      entry.id = randomUUID();
      entries.push(entry);
    }
    const temporary = this.customFile + '.' + process.pid + '.tmp';
    fs.writeFileSync(temporary, JSON.stringify({ version: 1, entries }, null, 2) + '\n', 'utf8');
    fs.renameSync(temporary, this.customFile);
    return { entry, entries };
  }

  publicState(inference) {
    const { policy, warning } = this.load();
    const usageFile = path.join(path.dirname(this.file), 'copilot-usage.json');
    let usage = {};
    try { usage = JSON.parse(fs.readFileSync(usageFile, 'utf8')); } catch {}
    return {
      warning,
      custom: this.loadCustom(),
      ollama: { ...policy.ollama, ...inference, spend: 0 },
      copilot: {
        enabled: false,
        model: usage.currentModel || 'auto',
        spendNanoAiu: Number.isSafeInteger(usage.totalNanoAiu) && usage.totalNanoAiu >= 0 ? usage.totalNanoAiu : null,
        spendAic: Number.isSafeInteger(usage.totalNanoAiu) && usage.totalNanoAiu >= 0 ? usage.totalNanoAiu / 1000000000 : null,
        sessionLimitAic: COPILOT_MAX_AIC,
        accountBalance: null,
      },
      cloudflare: { ...policy.cloudflare, enabled: false, eligibility: 'unverified', accountQuota: null,
        configuredQuota: 0, publishedFreeAllocation: 10000, reset: '00:00 UTC' },
      localModels: LOCAL_MODELS, cloudModels: CLOUD_MODELS,
    };
  }

  vault(action, windowHandle = '0') {
    if (!['status', 'prompt', 'forget'].includes(action)) throw new Error('Unknown credential operation.');
    const account = this.load().policy.cloudflare.account;
    if (!account) {
      if (action === 'status') return Promise.resolve({ stored: false });
      throw new Error('Save a valid Cloudflare account ID first.');
    }
    const exclusive = action !== 'status';
    if (exclusive && this.pendingVaultChange) throw new Error('A credential operation is already open.');
    if (exclusive) this.pendingVaultChange = true;
    return new Promise((resolve, reject) => {
      execFile(this.python, ['-B', this.helper, action, account, windowHandle],
        { windowsHide: true, timeout: action === 'prompt' ? 180000 : 6000, maxBuffer: 2048 },
        (error, output) => {
          if (exclusive) this.pendingVaultChange = false;
          if (error) return reject(new Error('Windows Credential Manager is unavailable or the prompt expired.'));
          try {
            const value = JSON.parse(output);
            if (typeof value.error === 'string') return reject(new Error(value.error));
            if (typeof value.stored !== 'boolean') throw new Error();
            resolve({ stored: value.stored, cancelled: value.cancelled === true });
          } catch {
            reject(new Error('Windows Credential Manager did not return a valid status.'));
          }
        });
    });
  }
}

module.exports = { Providers, LOCAL_MODELS };
