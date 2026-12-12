const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash, randomUUID } = require('node:crypto');
const { execFile, spawn } = require('node:child_process');
const { Providers, LOCAL_MODELS } = require('./providers.cjs');

const ORIGINAL_BASE = 'f94f859a3af6e8b21b84e5856fa57d20f08320d8';
const [DEFAULT_MODEL] = LOCAL_MODELS;
const VALID_ID = /^[a-f0-9]{32}$/;
const ACTIVE = new Set(['running', 'paused', 'stopping', 'interrupted']);
const OUTCOMES = new Set(['completed', 'blocked', 'failed', 'expired', 'stopped', 'emergency-stopped']);

function read(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

function write(file, value) {
  const pending = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(pending, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(pending, file);
}

function readTail(file, limit = 65536) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const buffer = Buffer.alloc(Math.min(size, limit));
    fs.readSync(fd, buffer, 0, buffer.length, size - buffer.length);
    return buffer.toString('utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function jsonLines(file) {
  return readTail(file).split(/\r?\n/).flatMap(line => {
    try {
      const value = JSON.parse(line);
      return value && typeof value === 'object' ? [value] : [];
    } catch { /* The producer may be writing the last line. */ }
    return [];
  });
}

function inputForShift(input, policy) {
  if (!input || !['verify', 'pilot'].includes(input.kind) || !Number.isSafeInteger(input.minutes) || input.minutes < 15 || input.minutes > 480
      || typeof input.objective !== 'string') throw new Error('Select a valid objective and operating window.');
  const objective = input.objective.trim();
  if (objective.length < 10 || objective.length > 1200) {
    throw new Error('Enter an objective between 10 and 1,200 characters.');
  }
  const model = input.kind === 'pilot' ? input.model ?? policy.ollama.model : null;
  if (input.kind === 'pilot' && (!policy.ollama.enabled || !policy.ollama.allowed.includes(model))) {
    throw new Error(policy.ollama.enabled ? 'Choose an allowed local Ollama model.' : 'Enable Ollama in Providers to start a pilot.');
  }
  const concurrency = input.kind === 'pilot' ? input.concurrency ?? 2 : 1;
  if (![1, 2].includes(concurrency)) throw new Error('Choose one or two concurrent reviewers.');
  return { objective, kind: input.kind, minutes: input.minutes, model, concurrency };
}

function workerEvent(row) {
  if (row.desktop === 'checkpoint-reconnected') return { time: row.time * 1000, kind: 'info',
    title: 'Private sessions restored from checkpoint', detail: row.job };
  if (row.desktop === 'gateway-outage') return { time: row.time * 1000, kind: 'warning',
    title: 'Private inference gateway disconnected', detail: 'Process exit ' + row.exit };
  if (row.desktop === 'gateway-recovered') return { time: row.time * 1000, kind: 'info',
    title: 'Private inference gateway reconnected', detail: 'Recovery attempt ' + row.attempt };
  if (!Number.isFinite(row.utc_epoch)) return null;
  const event = { time: row.utc_epoch * 1000, agent: row.agent, agentId: row.agentId, task: row.increment,
    kind: 'info', detail: row.detail ?? row.reason ?? '', model: row.model, previousModel: row.previousModel, latency: row.latency_ms };
  if (row.accepted) return { ...event, title: 'Candidate accepted by the engine', detail: row.accepted, kind: 'pass' };
  if (row.dispatched && row.turn) return { ...event, title: 'Worker request dispatched', detail: row.turn };
  if (row.reply && row.turn) return { ...event, title: 'Worker reply recorded', detail: row.turn };
  if (row.outcome === 'provider-fallback') return { ...event, title: 'Model fallback recorded', kind: 'warning' };
  if (row.outcome === 'provider-transition') return { ...event, title: 'Provider transition recorded', kind: 'info' };
  if (row.outcome === 'model-transition') return { ...event, title: 'Model transition recorded' };
  if (row.outcome === 'provider-offline') return { ...event, title: 'Waiting for local inference', kind: 'warning' };
  if (row.outcome === 'provider-error') return { ...event, title: 'Local inference error recorded', kind: 'warning' };
  if (row.outcome === 'provider-recovered') return { ...event, title: 'Local inference recovered' };
  if (row.planned === true) return { ...event, title: 'Assignments delegated',
    detail: (row.increments || []).map(id => '#' + id).join(', ') };
  if (row.outcome === 'independent-review') return { ...event, title: 'Independent verdicts received',
    detail: 'Review: ' + row.review + ' · QA: ' + (row.peerPassed ? 'passed' : 'no pass received') };
  if (row.outcome === 'correction' || row.outcome === 'correction-exhausted') return { ...event,
    title: row.outcome === 'correction' ? 'Correction requested' : 'Correction limit reached', kind: 'warning' };
  if (row.verification?.length) return { ...event, title: 'Verification command passed',
    detail: row.verification.join(' '), kind: 'pass' };
  if (row.outcome === 'provider-backoff') return { ...event, title: 'Provider backoff recorded', kind: 'warning' };
  if (row.outcome === 'conversation-archive-error') return { ...event, title: 'Could not save a conversation', kind: 'warning' };
  return null;
}

function processorSample() {
  return os.cpus().reduce((totals, processor) => [
    totals[0] + processor.times.idle,
    totals[1] + Object.values(processor.times).reduce((sum, value) => sum + value, 0),
  ], [0, 0]);
}

class Workforce {
  constructor(root) {
    this.root = root;
    this.runs = path.join(root, 'data', 'runs');
    this.python = path.join(root, 'setup', 'python', 'Scripts', 'python.exe');
    this.providers = new Providers(root, this.python);
    this.baseline = path.join(root, 'workspaces', 'an-atomized');
    this.history = path.join(root, 'history');
    this.openCode = path.join(process.env.APPDATA, 'npm', 'node_modules', '@opencode', 'cli', 'bin', 'opencode.exe');
    this.runner = null;
    this.emergencyFile = path.join(root, 'data', 'emergency-stop.json');
    this.baselinePointer = path.join(root, 'engine', 'verified-baseline.txt');
    this.inference = { connected: false, models: [], checkedAt: 0 };
    this.cpu = processorSample();
    this.usage = null;
    fs.mkdirSync(this.runs, { recursive: true });
    fs.mkdirSync(path.join(root, 'data', 'logs'), { recursive: true });
    this.agents = read(path.join(this.history, 'specialists.json'), []).map(row => ({
      id: /^Bot([1-9][0-9]*)(?:\.\d+)?\s/.exec(row.agent)?.[1] ||
        (row.agent === 'KILO' ? '11' : 'agent-' + createHash('sha256').update(row.agent).digest('hex').slice(0, 16)),
      name: row.agent,
      specialty: row.specialization,
      role: row.configuredRole,
      session: row.session, location: row.location,
      provider: row.provider, model: row.model, priorAvailability: row.availability,
      verified: row.verified === true,
    }));
    this.archives = read(path.join(this.history, 'gameplay-acceptance.json'), {trials: []}).trials
      .filter(trial => Array.isArray(trial.accepted) && trial.accepted.length > 0)
      .map(trial => ({ label: 'Historical gameplay trial', commits: trial.accepted }));
    this.recoverRecords();
    this.timer = setInterval(() => this.watchdog(), 1000);
    this.timer.unref();
  }

  directory(id) {
    if (typeof id !== 'string' || !VALID_ID.test(id)) throw new Error('That run could not be opened.');
    const dir = path.join(this.runs, id);
    if (!fs.existsSync(dir) || fs.lstatSync(dir).isSymbolicLink()) throw new Error('That run could not be opened.');
    return dir;
  }

  record(id) {
    return read(path.join(this.directory(id), 'run.json'));
  }

  records() {
    return fs.readdirSync(this.runs, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && VALID_ID.test(entry.name))
      .map(entry => this.record(entry.name))
      .filter(Boolean)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  save(meta) {
    write(path.join(this.directory(meta.id), 'run.json'), meta);
  }

  recoverRecords() {
    for (const row of this.records()) {
      if (!ACTIVE.has(row.status)) continue;
      const dir = this.directory(row.id);
      const outcome = read(path.join(dir, 'outcome.json'));
      if (row.status === 'stopping' && read(this.emergencyFile, {}).runId === row.id) {
        this.save({ ...row, status: 'emergency-stopped', detail: 'Emergency stop stayed latched across restart.', finishedAt: Date.now() });
      } else if (outcome && OUTCOMES.has(outcome.status) && !(row.status === 'interrupted' && outcome.status === 'stopped')) {
        this.save({ ...row, status: outcome.status, detail: outcome.detail, finishedAt: Date.now() });
      } else {
        const expired = row.deadline <= Date.now();
        const status = row.status === 'stopping' ? 'stopped' : expired ? 'expired' : 'interrupted';
        write(path.join(dir, 'request.json'), { mode: status === 'interrupted' ? 'interrupted' : 'stopped' });
        this.save({ ...row, status, detail: status === 'interrupted'
          ? 'The app reopened after an interruption. The workspace and checkpoints remain here.'
          : 'The shift ended. Its evidence remains available.' });
      }
    }
  }

  current() {
    const rows = this.records();
    return rows.find(row => ACTIVE.has(row.status)) || rows[0] || null;
  }

  startupReadiness() {
    return fs.existsSync(this.python) && fs.existsSync(path.join(this.baseline, 'node_modules', 'typescript', 'bin', 'tsc'));
  }

  assertProviderSettingsEditable() {
    if (read(this.emergencyFile, {}).latched === true) {
      throw new Error('Clear emergency stop before saving provider settings.');
    }
    if (this.runner || this.records().some(row => ACTIVE.has(row.status))) {
      throw new Error('Provider policy is fixed for the active or interrupted shift.');
    }
  }

  saveProviders(input) {
    this.assertProviderSettingsEditable();
    return this.providers.save(input);
  }

  saveCustomProvider(input) {
    this.assertProviderSettingsEditable();
    return this.providers.saveCustom(input);
  }

  async probeProvider(id) {
    if (id === 'copilot') throw new Error('Copilot connections are locked until included usage can be verified.');
    if (id === 'ollama') return this.checkInference(true);
    throw new Error('Cloudflare connectivity is locked pending account eligibility.');
  }

  async checkInference(force = false) {
    if (this.pendingInference) return this.pendingInference;
    if (!force && Date.now() - this.inference.checkedAt < 12000) return this.inference;
    this.pendingInference = (async () => {
      let connected = false;
      let models = [];
      try {
        const response = await fetch('http://127.0.0.1:11434/api/tags', {
          redirect: 'error', signal: AbortSignal.timeout(1800),
        });
        if (response.ok) {
          const payload = await response.json();
          if (Array.isArray(payload.models)) {
            models = payload.models.filter(item => item.digest && item.size > 0)
              .map(item => item.name).filter(name => typeof name === 'string').slice(0, 16);
            connected = true;
          }
        }
      } catch { /* A stopped Ollama service is a normal availability state. */ }
      this.inference = { connected, models, checkedAt: Date.now() };
      fs.appendFileSync(path.join(this.root, 'data', 'provider-routing.ndjson'), JSON.stringify({
        time: Date.now(), provider: 'ollama', state: connected ? 'available' : 'unavailable',
        detail: connected ? `${models.length} local models` : 'Ollama did not respond',
      }) + '\n', 'utf8');
      this.pendingInference = null;
      return this.inference;
    })();
    return this.pendingInference;
  }

  baseCommit() {
    if (!fs.existsSync(this.baselinePointer)) return ORIGINAL_BASE;
    const commit = fs.readFileSync(this.baselinePointer, 'ascii').trim();
    if (!/^[a-f0-9]{40}$/.test(commit)) throw new Error('The verified baseline pointer is invalid.');
    return commit;
  }

  profile(id) {
    if (!this.agents.some(agent => agent.id === id)) throw new Error('Unknown specialist profile.');
    const summaries = [];
    for (const record of this.records().slice(0, 30)) {
      if (!record.operational) continue;
      const folder = path.join(this.directory(record.id), 'runtime');
      const role = Object.values(read(path.join(folder, 'operational-agents.json'), {})).find(worker => worker.agentId === id);
      if (!role) continue;
      const turns = read(path.join(folder, 'conversations.json'), []).filter(turn => turn.agentId === id);
      summaries.push({ runId: record.id, objective: record.objective, status: record.status, role: role.role,
        session: role.session, worktree: role.worktree, turns: turns.length,
        models: [...new Set(turns.map(turn => turn.model))], lastTurn: turns.at(-1)?.turn });
    }
    return summaries;
  }

  describe(row, full = false) {
    if (!row) return null;
    const dir = this.directory(row.id);
    const outcome = read(path.join(dir, 'outcome.json'), {});
    const heartbeat = read(path.join(dir, 'runtime', 'latest-heartbeat.json'), {});
    let plan = read(path.join(dir, 'plan.json'), []);
    let checks = read(path.join(dir, 'checks.json'), []);
    if (!plan.length && row.kind === 'verify') {
      plan = checks.map((check, index) => ({ title: check.title, dependsOn: index ? [index] : [],
        verification: check.command ? [check.command] : [] }));
    }
    if (full) checks = checks.map(check => {
      if (check.sha256 || !/^check-[1-9][0-9]*\.log$/.test(check.log)) return check;
      const file = path.join(dir, check.log);
      if (!fs.existsSync(file)) return check;
      const stat = fs.lstatSync(file);
      if (!stat.isFile() || stat.size > 32 * 1024 * 1024) return check;
      return { ...check, sha256: createHash('sha256').update(fs.readFileSync(file)).digest('hex') };
    });
    const checkpoints = fs.existsSync(path.join(dir, 'runtime', 'checkpoints.sqlite'));
    const accepted = Array.isArray(outcome.accepted) ? outcome.accepted : heartbeat.accepted || [];
    const workerRows = row.kind === 'pilot' ? row.operational
      ? [...jsonLines(path.join(dir, 'runtime', 'workflow-events.ndjson')),
        ...jsonLines(path.join(dir, 'worker.log')).filter(entry => entry.desktop)]
      : jsonLines(path.join(dir, 'worker.log')) : [];
    const operationalAgents = Object.values(read(path.join(dir, 'runtime', 'operational-agents.json'), {})).map(worker => {
      const relevant = workerRows.filter(event => event.agentId === worker.agentId);
      const last = relevant.findLast(event => event.dispatched || event.reply || event.outcome === 'provider-error');
      const status = !last ? 'Connected' : last.reply ? 'Responded'
        : last.dispatched && this.runner?.id === row.id ? 'Turn in flight' : last.outcome === 'provider-error' ? 'Provider error' : 'Dispatch saved';
      return { id: worker.agentId, role: worker.role, session: worker.session, location: worker.worktree,
        status, model: last?.model, lastSeen: last?.utc_epoch ? last.utc_epoch * 1000 : null, operational: relevant.some(event => event.reply) };
    });
    const acceptedTasks = { ...heartbeat.acceptedTasks, ...Object.fromEntries(workerRows
      .filter(entry => Number.isInteger(entry.increment) && entry.accepted && accepted.includes(entry.accepted))
      .map(entry => [entry.increment, entry.accepted])) };
    const activity = [...jsonLines(path.join(dir, 'activity.ndjson')).filter(event => typeof event.title === 'string'),
      ...workerRows.map(workerEvent).filter(Boolean)].sort((a, b) => a.time - b.time).slice(-80);
    const conversationFile = path.join(dir, 'runtime', 'conversations.json');
    const conversationVersion = fs.existsSync(conversationFile) ? fs.statSync(conversationFile).mtimeMs : 0;
    const pilotChecks = full ? workerRows.filter(entry => entry.verification && accepted.includes(entry.commit))
      .map(entry => ({ commit: entry.commit, task: entry.increment, command: entry.verification,
        sha256: entry.sha256, exit: entry.exit, file: entry.outputFile })) : undefined;
    return { ...row, plan, checks, checkpoints, accepted, acceptedTasks, activity, conversationVersion, pilotChecks,
      conversations: full && conversationVersion ? read(conversationFile, []) : undefined,
      task: heartbeat.task || null, parked: heartbeat.parked || {}, phase: heartbeat.outcome || null,
      operationalAgents, heartbeatAt: heartbeat.observed ? heartbeat.observed * 1000 : null,
      stale: row.operational && this.runner?.id === row.id && Date.now() - (heartbeat.observed ? heartbeat.observed * 1000 : row.createdAt) > 65000,
      workerRunning: this.runner?.id === row.id };
  }

  async snapshot() {
    const inference = await this.checkInference();
    const providers = this.providers.publicState(inference);
    const now = processorSample();
    const budget = now[1] - this.cpu[1];
    if (budget > 0) this.usage = Math.round(100 * (1 - (now[0] - this.cpu[0]) / budget));
    this.cpu = now;
    return { current: this.describe(this.current()), history: this.records().slice(0, 60),
      archives: this.archives, agents: this.agents, ready: this.startupReadiness(),
      providers, provider: { ...inference, enabled: providers.ollama.enabled,
        openCode: fs.existsSync(this.openCode), model: providers.ollama.model, routable: providers.ollama.allowed },
      providerRouting: jsonLines(path.join(this.root, 'data', 'provider-routing.ndjson')).slice(-80),
      resources: { cpu: this.usage, total: os.totalmem(), free: os.freemem() },
      baseline: this.baseCommit().slice(0, 7), emergency: read(this.emergencyFile, {}).latched === true };
  }

  preview(input) {
    const shift = inputForShift(input, this.providers.load().policy);
    if (!this.startupReadiness()) throw new Error('The local project setup needs attention.');
    return new Promise((resolve, reject) => {
      const child = execFile(this.python, ['-B', path.join(this.root, 'engine', 'desktop_run.py'), '--preview'],
        { cwd: this.root, windowsHide: true, encoding: 'utf8', timeout: 10000, maxBuffer: 256 * 1024 },
        (error, output) => {
          if (error) return reject(new Error('The engine could not preview this objective.'));
          try {
            const result = JSON.parse(output);
            if (result.error) return reject(new Error(result.error));
            if (!Array.isArray(result.plan) || !result.plan.length) throw new Error();
            resolve(result.plan);
          } catch {
            reject(new Error('The engine did not return a valid task plan.'));
          }
        });
      child.stdin.on('error', () => {});
      child.stdin.end(JSON.stringify(shift) + '\n');
    });
  }

  async start(input) {
    let policy = this.providers.load().policy;
    let shift = inputForShift(input, policy);
    if (!this.startupReadiness()) throw new Error('The local project setup needs attention.');
    if (shift.kind === 'pilot') {
      if (!fs.existsSync(this.openCode)) throw new Error('The approved local OpenCode CLI is unavailable.');
      await this.preview(shift);
      policy = this.providers.load().policy;
      shift = inputForShift(input, policy);
    }
    if (read(this.emergencyFile, {}).latched) throw new Error('Clear the emergency stop before starting a shift.');
    this.watchdog();
    if (this.runner || this.records().some(row => ACTIVE.has(row.status))) {
      throw new Error('Finish or stop the current shift before opening another.');
    }
    const id = randomUUID().replace(/-/g, '');
    const dir = path.join(this.runs, id);
    fs.mkdirSync(dir);
    const now = Date.now();
    const row = { id, ...shift, base: this.baseCommit(), operational: shift.kind === 'pilot', createdAt: now,
      ...(shift.kind === 'pilot' ? { localModels: policy.ollama.allowed } : {}),
      deadline: now + shift.minutes * 60000, status: 'running', detail: 'Opening the isolated workspace.' };
    this.save(row);
    write(path.join(dir, 'request.json'), { mode: 'running' });
    this.launch(row);
    return this.describe(row);
  }

  launch(row) {
    const dir = this.directory(row.id);
    const log = fs.openSync(path.join(dir, 'launcher.log'), 'a');
    let child;
    try {
      child = spawn(this.python, ['-B', path.join(this.root, 'engine', 'desktop_run.py'), dir], {
        cwd: this.root, windowsHide: true, stdio: ['ignore', log, log],
      });
    } finally {
      fs.closeSync(log);
    }
    const owned = { id: row.id, child, requested: null, alarm: null };
    this.runner = owned;
    child.once('error', error => this.finish(owned, 'Could not start the local runner. ' + error.message));
    child.once('exit', () => this.finish(owned, 'The local runner exited before reporting a result.'));
  }

  finish(owned, defaultDetail) {
    if (this.runner !== owned) return;
    this.runner = null;
    clearTimeout(owned.alarm);
    const row = this.record(owned.id);
    const outcome = read(path.join(this.directory(row.id), 'outcome.json'), {});
    const status = owned.requested || (OUTCOMES.has(outcome.status) ? outcome.status : 'failed');
    const detail = owned.requested === 'interrupted'
      ? 'Shift checkpoint preserved when the app closed.'
      : owned.requested === 'expired' ? 'The operating window ended. Pending work was preserved.'
      : owned.requested === 'stopped' ? 'The owned worker stopped. Workspace and evidence were preserved.'
      : owned.requested === 'emergency-stopped' ? 'Emergency stop terminated the owned worker. Evidence was preserved.'
      : outcome.detail || defaultDetail;
    this.save({ ...row, status, detail, finishedAt: Date.now() });
  }

  requestStop(row, status) {
    const dir = this.directory(row.id);
    const mode = status === 'emergency-stopped' ? 'emergency-stop' : status === 'interrupted' ? 'interrupted' : 'stopped';
    write(path.join(dir, 'request.json'), { mode });
    const owned = this.runner;
    if (owned?.id === row.id) {
      if (owned.requested && status !== 'emergency-stopped') return;
      clearTimeout(owned.alarm);
      owned.requested = status;
      this.save({ ...row, status: 'stopping', detail: 'Stopping the owned worker.' });
      if (status === 'emergency-stopped') owned.child.kill();
      else owned.alarm = setTimeout(() => owned.child.kill(), 3400);
    } else {
      this.save({ ...row, status, detail: 'The workspace and evidence were preserved.', finishedAt: Date.now() });
    }
  }

  control(action) {
    if (!['pause', 'resume', 'stop', 'emergency-stop', 'clear-emergency'].includes(action)) throw new Error('Unknown shift control.');
    this.watchdog();
    const row = this.current();
    if (action === 'emergency-stop') {
      write(this.emergencyFile, { latched: true, time: Date.now(), runId: row?.id });
      if (row && ACTIVE.has(row.status)) this.requestStop(row, 'emergency-stopped');
      return row ? this.describe(this.record(row.id)) : null;
    }
    if (action === 'clear-emergency') {
      if (this.runner) throw new Error('Wait for the owned process to exit before clearing the emergency stop.');
      write(this.emergencyFile, { latched: false, time: Date.now() });
      return this.describe(row);
    }
    if (read(this.emergencyFile, {}).latched) throw new Error('Emergency stop is latched.');
    if (!row || !ACTIVE.has(row.status) || row.status === 'stopping') throw new Error('There is no shift for this control.');
    if (action === 'stop') {
      this.requestStop(row, 'stopped');
    } else if (action === 'pause' && row.status === 'running') {
      write(path.join(this.directory(row.id), 'request.json'), { mode: 'paused' });
      this.save({ ...row, status: 'paused', detail: 'Pause requested. The current step can finish before the next starts.' });
    } else if (action === 'resume' && ['paused', 'interrupted'].includes(row.status)) {
      if (row.deadline <= Date.now()) throw new Error('The original operating window has ended.');
      if (row.status === 'interrupted' && row.kind === 'pilot' && !row.operational) {
        throw new Error('Review this interrupted pilot and stop its record before starting a new scoped shift.');
      }
      write(path.join(this.directory(row.id), 'request.json'), { mode: 'running' });
      const resumed = { ...row, status: 'running', detail: 'Resuming within the original operating window.' };
      delete resumed.finishedAt;
      this.save(resumed);
      if (!this.runner) {
        const outcomePath = path.join(this.directory(row.id), 'outcome.json');
        if (fs.existsSync(outcomePath)) fs.renameSync(outcomePath, path.join(this.directory(row.id), 'outcome-prior-' + Date.now() + '.json'));
        this.launch(resumed);
      }
    } else {
      throw new Error('That control does not apply to the current shift.');
    }
    return this.describe(this.record(row.id));
  }

  watchdog() {
    if (!this.runner || this.runner.requested) return;
    const row = this.record(this.runner.id);
    if (Date.now() >= row.deadline) this.requestStop(row, 'expired');
  }

  shutdown() {
    clearInterval(this.timer);
    if (!this.runner) return Promise.resolve();
    const owned = this.runner;
    return new Promise(resolve => {
      owned.child.once('exit', resolve);
      owned.child.once('error', resolve);
      this.requestStop(this.record(owned.id), 'interrupted');
      setTimeout(resolve, 4400).unref();
    });
  }
}

module.exports = Workforce;
