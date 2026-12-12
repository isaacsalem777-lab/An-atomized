import { layoutOrganization, routeReportingEdges } from './org-layout.js';

const $ = id => document.getElementById(id);
const defaults = {
  verify: 'Verify the muscular checkpoint rules and anatomy catalog on the pinned project baseline.',
  pilot: 'Improve muscular lesson checkpoint recovery and progress persistence.',
};
const statusText = {
  running: 'Running', paused: 'Pause requested', stopping: 'Stopping', stopped: 'Stopped',
  completed: 'Completed', blocked: 'Blocked', failed: 'Failed', expired: 'Window ended',
  interrupted: 'Interrupted', 'emergency-stopped': 'Emergency stopped',
};
const active = new Set(['running', 'paused', 'stopping', 'interrupted']);
const day = new Intl.DateTimeFormat([], { dateStyle: 'medium' });
const time = new Intl.DateTimeFormat([], { timeStyle: 'short' });
const stamp = value => Number.isFinite(value) && value > 0 ? day.format(value) + ' · ' + time.format(value) : 'Unrecorded';
const svgNS = 'http://www.w3.org/2000/svg';

let snapshot;
let view = 'command';
let historical;
let fullRun;
let fullRequest;
let loading = false;
let busy = false;
let disconnected = false;
let planKey;
let previousKind = 'verify';
let taskView = 'board';
let activityMode = 'events';
let zoomFactor = 1;
let hovered = false;
let inspectorSource;
const renders = new Map();

let advanced = false;
try { advanced = localStorage.getItem('awf_advanced') === '1'; } catch (e) { advanced = false; }

const SIMPLE_NAV = [['home', 'Home', '⌂'], ['history', 'Past work', '◷'], ['settings', 'Settings', '⚙']];
const ADV_NAV = [['overview', 'Overview', '◈'], ['agents', 'Agents', '◆'], ['objectives', 'Objectives', '◎'],
  ['history', 'History', '◷'], ['settings', 'Settings', '⚙']];

const friendlyStatus = {
  running: ['Working on it', 'live'], paused: ['Paused', 'warn'], stopping: ['Wrapping up', 'live'],
  stopped: ['Stopped', ''], completed: ['All done', 'ok'], blocked: ['Needs your attention', 'warn'],
  failed: ['Something went wrong', 'bad'], expired: ['Time’s up', 'warn'], interrupted: ['Paused', 'warn'],
  'emergency-stopped': ['Stopped by you', 'bad'],
};
const friendlyRole = { implementation: 'Building', 'integration review': 'Reviewing', 'independent QA': 'Testing' };
const friendlyAgent = {
  Responded: 'Finished a turn', Connected: 'Ready', 'Turn in flight': 'Working',
  'Provider error': 'Waiting', 'Dispatch saved': 'Ready',
};

function plainError(message) {
  const m = String(message || '');
  if (/ready|readiness|setup/i.test(m)) return 'The workspace is not ready yet. Give it a moment and try again.';
  if (/emergency/i.test(m)) return 'The workforce is stopped. Clear the stop in Settings first.';
  if (/active|running|already/i.test(m)) return 'The workforce is already working on something.';
  if (/model|opencode|provider|ollama/i.test(m)) return 'The local AI is not available right now. Check Settings.';
  return m || 'Something went wrong. Please try again.';
}

function el(tag, text, css) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (css) node.className = css;
  return node;
}

function svg(tag, attrs, text) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (text != null) node.textContent = text;
  return node;
}

function button(text, action, css = 'button') {
  const control = el('button', text, css);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function status(node, text, tone = '') {
  if (node.textContent !== text) node.textContent = text;
  if (node.dataset.tone !== tone) node.dataset.tone = tone;
  return node;
}

function empty(text) { return el('p', text, 'empty'); }

function notice(text = '') {
  $('notice').textContent = text;
  $('notice').hidden = !text;
}

function facts(entries) {
  const list = el('dl', null, 'facts');
  for (const [name, value] of entries) {
    const row = el('div');
    row.append(el('dt', name), el('dd', value ?? 'Unrecorded'));
    list.append(row);
  }
  return list;
}

function changed(key, value, draw) {
  const fingerprint = JSON.stringify(value);
  if (renders.get(key) === fingerprint) return;
  renders.set(key, fingerprint);
  draw();
}

async function request(operation, data) {
  const reply = await window.workforce[operation](data);
  if (!reply?.ok) throw new Error(reply?.error || 'The local engine request failed.');
  return reply.value;
}

function selectedRun() { return historical ?? snapshot?.current; }
function taskPlan(run) { return run?.plan || []; }

function taskState(run, task, index) {
  const check = run.checks.find(entry => entry.title === task.title);
  if (run.simulated === true || task.simulated === true || check?.simulated === true) return ['Simulated', 'warn', 'attention'];
  if (check?.exit === 0) return ['Verified', 'ok', 'verified'];
  if (Number.isInteger(check?.exit)) return ['Failed', 'bad', 'attention'];
  if (run.acceptedTasks?.[index]) return ['Verified', 'ok', 'verified'];
  if (Object.hasOwn(run.parked ?? {}, index)) return ['Blocked', 'warn', 'attention'];
  if (run.kind === 'verify' && run.workerRunning) {
    const last = run.activity.findLast(event => event.title === task.title);
    if (last?.kind === 'checking') return ['Verifying', 'live', 'progress'];
  }
  if (run.task === index && run.workerRunning) return ['Current assignment', 'live', 'progress'];
  if (!active.has(run.status)) return ['No result', '', 'queued'];
  return ['Queued', '', 'queued'];
}

function remaining(deadline) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 60000)) + ' min left';
}

function setupHeader() {
  const run = snapshot?.current;
  const provider = snapshot?.provider;
  const phase = run?.status;
  const tone = { failed: 'bad', running: 'live', blocked: 'warn', paused: 'warn', interrupted: 'warn' };
  status($('shift-state'), disconnected ? 'Disconnected' : statusText[phase] || (snapshot ? 'Ready' : 'Loading'),
    disconnected ? 'bad' : tone[phase]);
  status($('setup-state'), disconnected ? 'State unavailable' : !snapshot ? 'Checking workspace' : snapshot.ready ? 'Workspace ready' : 'Setup needs attention',
    disconnected || snapshot?.ready === false ? 'warn' : snapshot?.ready ? 'ok' : '');
  $('top-objective').textContent = run?.objective || 'No objective yet';
  $('top-context').textContent = active.has(phase) ? [
    run.kind === 'pilot' ? run.model || provider.model : 'Baseline checks', remaining(run.deadline),
  ].join(' · ') : provider?.connected ? 'Local Ollama available' : 'Local workspace';
  const unavailable = busy || disconnected;
  if (snapshot?.emergency) status($('shift-state'), 'Emergency stop latched', 'bad');
  else if (run?.stale) status($('shift-state'), 'Awaiting engine update', 'warn');
  $('emergency-stop').disabled = !snapshot || snapshot.emergency;
  $('clear-emergency').disabled = unavailable || !snapshot?.emergency || Boolean(run?.workerRunning);
  $('pause').disabled = unavailable || snapshot?.emergency || phase !== 'running';
  $('resume').disabled = unavailable || !(phase === 'paused' || (phase === 'interrupted' && (run.kind === 'verify' || run.operational)));
  $('stop').disabled = unavailable || !['running', 'paused', 'interrupted'].includes(phase);
  $('new-objective').disabled = unavailable || !snapshot || snapshot.emergency || active.has(phase) || !snapshot.ready;
}

const groups = [
  { name: 'Anatomy and geometry', roles: /anatomical|geometry/ },
  { name: 'Learning and curriculum', roles: /learning|curriculum|gameplay/ },
  { name: 'Rendering and performance', roles: /rendering|performance/ },
  { name: 'QA and integration', roles: /qa|integration/i },
  { name: 'Coordination', roles: /coordination/ },
];

function teams(agents) {
  const unmatched = agents.filter(agent => !groups.some(group => group.roles.test(agent.specialty)));
  return [...groups.map(group => ({
    name: group.name, agents: agents.filter(agent => group.roles.test(agent.specialty)),
  })), { name: 'Other specialists', agents: unmatched }].filter(group => group.agents.length);
}

function overview() {
  const { current: run, provider, resources, agents, baseline } = snapshot;
  $('baseline').textContent = 'Snapshot ' + baseline;
  $('agent-count').textContent = agents.length;
  const operational = run?.operationalAgents?.filter(agent => agent.operational).length || 0;
  $('agent-caption').textContent = operational + ' responded in latest shift';
  const passed = run?.checks.filter(check => check.exit === 0).length ?? 0;
  $('check-count').textContent = run?.checks.length ? passed + ' / ' + run.checks.length : '—';
  $('check-caption').textContent = run?.checks.length ? 'Passed in latest shift' : 'No check results';
  $('provider-state').textContent = provider.connected ? 'Available' : 'Offline';
  $('provider-caption').textContent = provider.connected ? provider.models.length + ' installed local models' : 'Ollama did not respond';
  $('memory-state').textContent = (resources.free / 1073741824).toFixed(1) + ' GB free';
  $('cpu-state').textContent = resources.cpu == null ? 'Measuring CPU' : resources.cpu + '% system CPU';
  $('shift-caption').textContent = run ? statusText[run.status] || run.status : 'Ready';
  $('shift-title').textContent = run?.objective || 'Ready for a new objective';
  $('shift-detail').textContent = run?.detail || 'Start a baseline verification or preview a reviewed muscular assignment.';
  const plan = taskPlan(run);
  const verified = plan.filter((task, i) => taskState(run, task, i + 1)[0] === 'Verified').length;
  $('shift-progress').hidden = !plan.length;
  $('shift-progress').max = plan.length || 1;
  $('shift-progress').value = verified;
  $('progress-label').textContent = plan.length ? verified + ' of ' + plan.length + ' tasks verified' : '';
  changed('recent', run?.activity, () => renderEvents($('recent-feed'), (run?.activity || []).slice(-7).reverse(), false));
  changed('teams', agents, () => {
    const leader = el('div', null, 'summary-node');
    leader.append(el('strong', 'Workforce supervisor'), el('small', 'Specialist areas'));
    const summary = el('div', null, 'summary-teams');
    for (const group of teams(agents)) {
      const tile = button(group.name, () => select('hierarchy'), 'org-group');
      tile.append(el('small', group.agents.length + (group.agents.length === 1 ? ' profile' : ' profiles')));
      summary.append(tile);
    }
    $('org-summary').replaceChildren(leader, summary);
  });
}

function inspect(type, title, contents) {
  const aside = $('inspector');
  if (aside.hidden) inspectorSource = document.activeElement;
  $('inspector-type').textContent = type;
  $('inspector-content').replaceChildren(el('h2', title), ...contents);
  aside.hidden = false;
  $('shell-body').classList.add('with-inspector');
  $('inspector-close').focus({ preventScroll: true });
}

function closeInspector(restore = true) {
  $('inspector').hidden = true;
  $('shell-body').classList.remove('with-inspector');
  if (restore && inspectorSource?.isConnected) inspectorSource.focus({ preventScroll: true });
  inspectorSource = null;
}

async function profileRun(id, agentName) {
  try {
    historical = await request('details', id);
    activityMode = 'conversations';
    for (const control of document.querySelectorAll('[data-activity-mode]')) {
      control.setAttribute('aria-pressed', control.dataset.activityMode === activityMode);
    }
    $('activity-filter').value = agentName;
    select('activity');
  } catch (error) { notice(error.message); }
}

async function inspectAgent(agent) {
  const run = snapshot.current?.operationalAgents?.find(item => item.id === agent.id);
  inspect('Specialist profile', agent.name, [
    el('p', agent.specialty, 'hint'),
    facts([
      ['Identity source', 'Imported workforce inventory'],
      ['Recorded role', agent.role],
      ['Historical provider', agent.provider],
      ['Historical model', agent.model],
      ['Historical session', agent.session],
      ['Historical workspace', agent.location],
      ['Last imported outcome', agent.priorAvailability],
      ['Latest shift', run?.status ?? 'Registered profile'],
      ['Operational role', run?.role],
      ['Private session', run?.session],
      ['Isolated workspace', run?.location],
      ['Most recent observed model', run?.model],
    ]),
  ]);
  const record = el('div');
  $('inspector-content').append(record);
  try {
    const summaries = await request('profile', agent.id);
    if (!record.isConnected) return;
    record.append(el('h3', 'Recent execution memory'));
    if (!summaries.length) record.append(el('p', 'No private execution session is recorded for this identity.', 'hint'));
    for (const history of summaries) {
      const card = el('div', null, 'transcript-turn');
      card.append(el('strong', history.objective), el('p', history.turns + ' retained turns · ' + history.role, 'hint'));
      if (history.models.length) card.append(el('p', history.models.join(' · '), 'hint'));
      if (history.turns) card.append(button('Read conversations', () => profileRun(history.runId, agent.name), 'text-button'));
      record.append(card);
    }
  } catch (error) { if (record.isConnected) record.append(el('p', error.message, 'hint')); }
}

function roster() {
  $('roster-count').textContent = snapshot.agents.length + ' profiles';
  changed('roster', [snapshot.agents, snapshot.current?.operationalAgents], () => {
    const cards = snapshot.agents.map(agent => {
      const card = button('', () => inspectAgent(agent), 'panel agent-card');
      const execution = snapshot.current?.operationalAgents?.find(worker => worker.id === agent.id);
      card.append(el('strong', agent.name), el('small', agent.specialty),
        el('span', execution ? execution.status : 'Registered', 'tag'));
      return card;
    });
    $('roster').replaceChildren(...cards);
  });
}

const geometry = { leaderWidth: 240, leaderHeight: 59, managerWidth: 209, managerHeight: 54,
  memberWidth: 221, memberHeight: 49, gap: 21, levelGap: 37, padding: 22, taskHeight: 0,
  sparsePadding: 23, fitZoomMax: 1, sparseFitZoomMax: 1 };

function addChartCard(canvas, node, agent) {
  const { x, y, width, height } = node;
  const card = svg('g', { class: 'chart-node', 'data-tier': node.tier, transform: 'translate(' + x + ' ' + y + ')' });
  card.append(svg('rect', { width, height, rx: 7 }), svg('text', { x: 10, y: 19 }, node.name),
    svg('text', { x: 10, y: 36, class: 'chart-description' }, node.role));
  card.append(svg('title', {}, node.name + ' · ' + node.role));
  if (agent) {
    card.dataset.agent = agent.id;
    card.dataset.search = (agent.name + ' ' + agent.specialty).toLowerCase();
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Inspect ' + agent.name);
    card.addEventListener('click', () => inspectAgent(agent));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); inspectAgent(agent); }
    });
  }
  canvas.append(card);
}

function orgChart() {
  const chart = $('chart');
  const indexed = new Map(snapshot.agents.map(agent => [agent.id, agent]));
  const roots = [{ id: 'supervisor', name: 'Workforce supervisor', role: 'Local shift engine', reports: teams(snapshot.agents)
    .map((group, i) => ({ id: 'group-' + i, name: group.name, role: group.agents.length + (group.agents.length === 1 ? ' profile' : ' profiles'), reports: group.agents.map(agent => ({
      id: agent.id, name: agent.name, role: agent.role || 'Imported specialist', reports: [],
    })) })) }];
  const viewport = { width: chart.clientWidth || 900, height: chart.clientHeight || 510 };
  const layout = layoutOrganization(roots, viewport, geometry);
  const chartFit = Math.min(layout.maxFitZoom, viewport.width / layout.width, viewport.height / layout.height);
  const scale = chartFit * zoomFactor;
  const canvas = svg('svg', { viewBox: '0 0 ' + layout.width + ' ' + layout.height, width: Math.round(layout.width * scale),
    height: Math.round(layout.height * scale), 'aria-label': 'Supervisor and specialty groups' });
  for (const edge of routeReportingEdges(layout.roots, geometry.gap)) {
    canvas.append(svg('path', { d: edge.path, class: 'chart-edge', 'aria-hidden': 'true' }));
  }
  function visit(node) {
    addChartCard(canvas, node, indexed.get(node.id));
    node.children.forEach(visit);
  }
  layout.roots.forEach(visit);
  chart.replaceChildren(canvas);
  $('hierarchy-count').textContent = snapshot.agents.length + ' specialist profiles';
  filterChart();
}

function filterChart() {
  const query = $('agent-search').value.trim().toLowerCase();
  for (const card of $('chart').querySelectorAll('[data-agent]')) {
    card.classList.toggle('dim', !card.dataset.search.includes(query));
  }
}

function showTask(run, task, i) {
  const [label, tone] = taskState(run, task, i);
  const contents = [
    status(el('span', null, 'status'), label, tone),
    facts([
      ['Assignment', i],
      ['Prerequisites', task.dependsOn?.map(id => '#' + id).join(', ') || 'None recorded'],
      ['Scope', task.file || (run.kind === 'verify' ? 'Pinned project baseline' : null)],
      ['Recorded assignee', task.assignee ?? (run.kind === 'verify' ? 'Local verification runner' : null)],
      ['Accepted candidate', run.acceptedTasks?.[i]],
    ]),
  ];
  if (run.parked?.[i]) contents.push(el('p', String(run.parked[i]), 'hint'));
  if (task.objective) {
    const scope = el('details');
    scope.append(el('summary', 'Reviewed scope and trusted changes'), el('pre', task.objective));
    contents.push(scope);
  }
  if (task.sourceWindows?.length) {
    const ranges = el('details');
    ranges.append(el('summary', 'Source windows'), el('pre', task.sourceWindows.map(window => window.join('\n→ ')).join('\n\n')));
    contents.push(ranges);
  }
  if (task.verification?.length) contents.push(el('h3', 'Verification commands'), el('pre', task.verification.map(args => args.join(' ')).join('\n')));
  contents.push(button('View shift evidence', () => select('evidence')));
  inspect('Task details', task.title, contents);
}

function taskCard(run, task, i) {
  const [label, tone] = taskState(run, task, i);
  const card = button('', () => showTask(run, task, i), 'board-card');
  card.append(el('small', '#' + i), el('strong', task.title),
    status(el('span', null, 'status'), label, tone));
  if (task.dependsOn?.length) card.append(el('small', 'After ' + task.dependsOn.map(id => '#' + id).join(', ')));
  return card;
}

function drawTaskGraph(run, tasks) {
  const columns = new Map();
  const level = (i, visited = new Set()) => {
    if (visited.has(i)) return 0;
    const parents = (tasks[i - 1]?.dependsOn || []).filter(id => Number.isInteger(id) && id > 0 && id <= tasks.length && !visited.has(id));
    return parents.length ? Math.max(...parents.map(id => level(id, new Set([...visited, i])))) + 1 : 0;
  };
  tasks.forEach((task, n) => {
    const tier = level(n + 1);
    if (!columns.has(tier)) columns.set(tier, []);
    columns.get(tier).push({ task, id: n + 1 });
  });
  const coords = new Map();
  for (const [tier, nodes] of columns) nodes.forEach((node, i) => coords.set(node.id, [tier * 245 + 20, i * 75 + 30]));
  const width = columns.size * 245 + 20;
  const height = Math.max(...[...columns.values()].map(nodes => nodes.length)) * 75 + 35;
  const area = el('div', null, 'chart task-graph');
  const canvas = svg('svg', { width, height, viewBox: '0 0 ' + width + ' ' + height, 'aria-label': 'Logical task dependencies' });
  tasks.forEach((task, n) => {
    const [x, y] = coords.get(n + 1);
    for (const id of task.dependsOn || []) {
      if (!coords.has(id)) continue;
      const [fromX, fromY] = coords.get(id);
      const mid = (fromX + 205 + x) / 2;
      canvas.append(svg('path', { class: 'chart-edge', d: 'M ' + (fromX + 205) + ' ' + (fromY + 25) +
        ' H ' + mid + ' V ' + (y + 25) + ' H ' + x, 'aria-hidden': 'true' }));
    }
  });
  tasks.forEach((task, n) => {
    const [x, y] = coords.get(n + 1);
    const card = svg('g', { class: 'chart-node', transform: 'translate(' + x + ' ' + y + ')', role: 'button', tabindex: '0',
      'data-agent': 'task', 'aria-label': 'Inspect task ' + (n + 1) + ' ' + task.title });
    const title = '#' + (n + 1) + ' ' + task.title;
    const parents = task.dependsOn?.length ? ' · after ' + task.dependsOn.map(id => '#' + id).join(', ') : '';
    card.append(svg('rect', { width: 205, height: 51, rx: 7 }), svg('title', {}, title),
      svg('text', { x: 8, y: 19 }, title.length > 28 ? title.slice(0, 27) + '…' : title),
      svg('text', { class: 'chart-description', x: 8, y: 37 }, taskState(run, task, n + 1)[0] + parents));
    card.addEventListener('click', () => showTask(run, task, n + 1));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showTask(run, task, n + 1); }
    });
    canvas.append(card);
  });
  area.append(canvas);
  return area;
}

function runContext(node, run) {
  node.replaceChildren(run?.objective || 'No shift recorded');
  if (!historical) return;
  node.append(button('Show latest shift', () => { historical = null; draw(); }, 'text-button'));
  if (view === 'evidence') {
    node.append(button('Archived task board', () => select('tasks'), 'text-button'),
      button('Archived activity and conversations', () => select('activity'), 'text-button'));
  }
}

function renderTasks() {
  const run = selectedRun();
  const tasks = taskPlan(run);
  const taskStatuses = tasks.map((task, i) => taskState(run, task, i + 1));
  changed('tasks', [run?.id, Boolean(historical), taskView, tasks, taskStatuses], () => {
    runContext($('task-context'), run);
    const target = $('task-board');
    if (!tasks.length) return target.replaceChildren(empty('The engine has not recorded a task plan for this shift.'));
    if (taskView === 'dependencies') return target.replaceChildren(drawTaskGraph(run, tasks));
    const board = el('div', null, 'board');
    for (const [key, label] of [['queued', 'Queued / no result'], ['progress', 'In progress'], ['verified', 'Verified'], ['attention', 'Needs attention']]) {
      const list = tasks.flatMap((task, n) => taskStatuses[n][2] === key ? [taskCard(run, task, n + 1)] : []);
      const lane = el('section', null, 'lane');
      const body = el('div', null, 'lane-body');
      body.append(...(list.length ? list : [empty('No tasks')]));
      lane.append(el('h2', label + ' · ' + list.length), body);
      board.append(lane);
    }
    target.replaceChildren(board);
  });
}


function eventTone(event) {
  return { pass: ['Recorded pass', 'ok'], error: ['Failed', 'bad'], warning: ['Attention', 'warn'],
    checking: ['Check started', 'live'], simulated: ['Simulated', 'warn'] }[event.kind] || ['Recorded event', ''];
}

function inspectEvent(event) {
  const [label, tone] = eventTone(event);
  inspect('Engine activity', event.title, [
    status(el('span', null, 'status'), label, tone),
    facts([['Recorded at', stamp(event.time)], ['Worker', event.agent], ['Task', event.task], ['Model', event.model],
      ['Previous model', event.previousModel], ['Turn latency', event.latency == null ? null : event.latency + ' ms']]),
    el('pre', event.detail || 'No additional detail was recorded.'),
    button('View shift evidence', () => select('evidence')),
  ]);
}

function renderEvents(target, list, groupDays) {
  if (!list.length) {
    target.replaceChildren(empty('No matching engine events.'));
    return;
  }
  const rows = [];
  let previousDay;
  for (const event of list) {
    const date = Number.isFinite(event.time) ? day.format(event.time) : 'Date unrecorded';
    if (groupDays && date !== previousDay) rows.push(el('h3', date, 'event-day'));
    previousDay = date;
    const row = el('div', null, 'event-row');
    const open = button('', () => inspectEvent(event), '');
    open.append(el('strong', event.title));
    const [label, tone] = eventTone(event);
    const detail = event.detail?.replace(/\.$/, '') === label ? '' : event.detail;
    open.append(el('small', [label, event.agent, event.task ? 'Task #' + event.task : '', detail].filter(Boolean).join(' · ')));
    if (tone) open.dataset.tone = tone;
    row.append(open, el('time', Number.isFinite(event.time) ? time.format(event.time) : ''));
    rows.push(row);
  }
  target.replaceChildren(...rows);
}

function jumpToLatest() {
  const feed = $('activity-feed');
  feed.scrollTop = feed.scrollHeight;
}

function transcriptCard(label, record) {
  const card = el('section', null, 'transcript-turn');
  card.append(el('h3', label), el('small', stamp(record.time)), el('pre', record.text || 'No text recorded.'));
  if (record.truncated) card.append(el('small', 'Long turn truncated in the desktop archive.'));
  return card;
}

function renderConversations(run, target, query) {
  const turns = (run?.conversations || []).filter(turn =>
    [turn.agent, turn.turn, turn.model, turn.request?.text, turn.reply?.text].join(' ').toLowerCase().includes(query));
  if (!turns.length) {
    target.replaceChildren(empty(run?.conversationVersion && !run?.conversations ? 'Reading saved worker turns…'
      : run?.conversations?.length ? 'No retained turns match this filter.'
      : 'No completed private worker turns are archived for this shift.'));
    return;
  }
  target.replaceChildren(...turns.map(turn => {
    const row = el('div', null, 'event-row');
    const open = button('', () => {
      inspect('Worker conversation', turn.agent, [
        facts([['Worker session', turn.session], ['Engine turn', turn.turn], ['Responding model', turn.model]]),
        transcriptCard('Engine request', turn.request), transcriptCard('Worker response', turn.reply),
      ]);
    }, '');
    open.append(el('strong', turn.agent + ' · ' + turn.turn), el('small', 'Completed turn · ' + turn.model));
    row.append(open, el('time', stamp(turn.reply.time)));
    return row;
  }));
}

function extendedKey(run) {
  return run ? JSON.stringify([run.id, run.status, run.conversationVersion, run.checks, run.accepted]) : null;
}

function resolvedRun(run) {
  return historical || (fullRun?.key === extendedKey(run) ? fullRun.value : run);
}

async function getFullRun(run) {
  if (!run || historical) return;
  const key = extendedKey(run);
  if (fullRun?.key === key || fullRequest === key) return;
  fullRequest = key;
  try {
    const result = await request('details', run.id);
    if (fullRequest === key) {
      fullRun = { key: extendedKey(result), value: result };
      if (view === 'evidence' || view === 'activity') drawView();
    }
  } catch (error) {
    notice(error.message);
  } finally {
    if (fullRequest === key) fullRequest = null;
  }
}

function renderActivity() {
  const source = selectedRun();
  const run = resolvedRun(source);
  const query = $('activity-filter').value.toLowerCase().trim();
  const target = $('activity-feed');
  const previousScroll = target.scrollTop;
  changed('activity-source', Boolean(historical), () => {
    const label = $('activity-source');
    label.replaceChildren(historical ? 'Archived shift' : 'Latest shift');
    if (historical) label.append(button('Show latest shift', () => { historical = null; draw(); }, 'text-button'));
  });
  $('activity-tools').hidden = activityMode !== 'events';
  if (activityMode === 'conversations' && source?.conversationVersion) void getFullRun(source);
  const data = activityMode === 'conversations' ? run?.conversations : run?.activity;
  changed('activity', [run?.id, activityMode, query, data, run?.conversationVersion], () => {
    if (activityMode === 'conversations') return renderConversations(run, target, query);
    const list = (run?.activity || []).filter(event =>
      [event.title, event.detail, event.agent, event.task ? 'task ' + event.task : ''].join(' ').toLowerCase().includes(query));
    renderEvents(target, list, true);
    if ($('follow-activity').checked && !hovered) jumpToLatest();
    else target.scrollTop = previousScroll;
  });
}

function renderModels() {
  const { provider, current } = snapshot;
  $('models-state').textContent = provider.connected ? 'Local only' : 'Ollama offline';
  $('model-probe').textContent = provider.checkedAt ? 'Checked ' + time.format(provider.checkedAt) : 'Waiting for probe';
  changed('models', [provider.models, provider.connected, provider.routable, current?.kind, current?.model, current?.status], () => {
    const supported = provider.routable || [];
    const union = [...new Set([...supported, ...provider.models])];
    $('model-list').replaceChildren(...union.map(model => {
      const row = el('div', null, 'model-row');
      const name = el('div');
      name.append(el('strong', model), el('small', current?.kind === 'pilot' && (current.model || provider.model) === model ?
        'Selected for latest pilot' : model === provider.model ? 'Default for new pilots' : supported.includes(model) ?
          'Supported for new pilots' : 'Installed · outside pilot policy'));
      row.append(name, status(el('span', null, 'status'), provider.models.includes(model) ? 'Installed' :
        provider.connected ? 'Unavailable' : 'Provider offline', provider.models.includes(model) ? 'ok' : 'warn'));
      return row;
    }));
  });
  const events = (current?.activity || []).filter(event => event.model || event.title === 'Starting local LangGraph');
  changed('model-events', events, () => renderEvents($('model-events'), events.slice().reverse(), false));
}

function renderProviders() {
  const providers = snapshot.providers;
  if (!providers) return;
  const ollama = providers.ollama;
  const copilot = providers.copilot;
  const cloudflare = providers.cloudflare;
  const locked = active.has(snapshot.current?.status) || snapshot.emergency;
  $('ollama-save').disabled = locked || busy || !ollama.allowed.length;
  $('ollama-model').disabled = locked || busy || !ollama.allowed.length;
  $('ollama-enabled').disabled = locked || busy;
  if (checkedModel && (!ollama.connected || !ollama.enabled || !ollama.models.includes(checkedModel))) {
    resetConnectionButton();
  }

  status($('providers-state'), ollama.enabled ? (ollama.connected ? 'Local AI connected' : 'Local AI offline') : 'Local AI disabled',
    ollama.enabled ? (ollama.connected ? 'ok' : 'bad') : 'warn');

  let oTone = 'warn', oText = 'Disabled';
  if (!ollama.enabled) { oTone = 'warn'; oText = 'Disabled'; }
  else if (ollama.connected) { oTone = 'ok'; oText = 'Connected'; }
  else { oTone = 'bad'; oText = 'Unavailable'; }
  status($('ollama-badge'), oText, oTone);
  changed('provider-configuration', [ollama.enabled, ollama.model, ollama.allowed], () => {
    $('ollama-enabled').checked = ollama.enabled;
    const select = $('ollama-model');
    select.replaceChildren(...ollama.allowed.map(model => el('option', model)));
    select.value = ollama.model;
  });
  changed('providers-ollama', [ollama.enabled, ollama.connected, locked, providers.warning], () => {
    $('ollama-usage').textContent = ollama.enabled ? 'Free · unlimited local use' : 'Local AI is off';
    $('ollama-status').textContent = snapshot.emergency ? 'Clear emergency stop before saving provider settings.'
      : locked ? 'Settings are fixed for the active shift.'
      : providers.warning || (ollama.enabled
        ? (ollama.connected ? 'Local AI is ready and free to use.' : 'Local AI is enabled but not responding. Start Ollama, then test the connection.')
        : 'Local AI is off. Turn it on to run the workforce for free.');
  });

  status($('copilot-badge'), 'Locked', 'warn');
  $('copilot-usage').textContent = copilot.spendNanoAiu == null ? 'Unrecorded' : copilot.spendAic.toFixed(3) + ' AIC';

  changed('providers-cloudflare', [cloudflare.account, cloudflare.eligibility, cloudflare.enabled], () => {
    if (document.activeElement !== $('cloudflare-account')) $('cloudflare-account').value = cloudflare.account || '';
    $('cloudflare-status-text').textContent = cloudflare.eligibility === 'unverified'
      ? 'Locked until eligibility is verified. A saved token stays in Windows Credential Manager.'
      : cloudflare.eligibility;
  });

  const fallback = ollama.enabled && ollama.allowed.length > 1;
  $('local-fallback-detail').textContent = fallback
    ? 'If a model is unavailable, the engine can retry with another approved local model.'
    : 'Enable local AI with more than one approved model to use automatic fallback.';
  renderSavedProviders(providers.custom.entries);
  updateCustomProviderActions();
}
function renderEvidence() {
  const source = selectedRun();
  const run = resolvedRun(source);
  if (source) void getFullRun(source);
  $('open-files').disabled = !run;
  changed('evidence', [Boolean(historical), run?.id, run?.status, run?.detail, run?.checks, run?.accepted, run?.checkpoints, run?.pilotChecks], () => {
    runContext($('evidence-context'), run);
    const list = $('evidence-list');
    if (!run) return list.replaceChildren(empty('No saved shift evidence.'));
    const openChecks = new Set([...list.querySelectorAll('details[open]')].map(node => node.dataset.check));
    const cards = run.checks.map(check => {
      const result = check.simulated === true || run.simulated === true ? ['Simulated', 'warn'] :
        check.exit === 0 ? ['Verified', 'ok'] : Number.isInteger(check.exit) ? ['Failed', 'bad'] : ['No result', ''];
      const details = el('details', null, 'panel evidence-card');
      details.dataset.check = check.title;
      details.open = openChecks.has(check.title);
      const heading = el('summary', check.title);
      heading.append(status(el('span', null, 'status'), ...result));
      details.append(heading, facts([['Exit code', check.exit], ['Output file', check.log], ['Output SHA-256', check.sha256],
        ['Command', check.command?.join(' ')]]));
      return details;
    });
    for (const commit of run.accepted) {
      const card = el('div', null, 'panel evidence-card');
      card.append(el('h2', 'Accepted candidate'), el('p', commit), el('small', 'Recorded by the engine. Owner review is separate.'));
      const verification = (run.pilotChecks || []).filter(check => check.commit === commit);
      if (verification.length) {
        const details = el('details');
        details.append(el('summary', 'Independent verification commands'));
        for (const check of verification) {
          details.append(facts([['Command', check.command.join(' ')], ['Recorded exit code', check.exit],
            ['Output SHA-256', check.sha256], ['Output file', check.file]]));
        }
        card.append(details);
      }
      cards.push(card);
    }
    const summary = el('div', null, 'panel evidence-card');
    summary.append(el('h2', statusText[run.status] || run.status), el('p', run.detail),
      el('p', run.checkpoints ? 'SQLite checkpoint recorded.' : 'No SQLite checkpoint for this shift.', 'hint'));
    list.replaceChildren(summary, ...(cards.length ? cards : [empty('No accepted candidate or check result is recorded.')]));
  });
}

function renderArchive() {
  changed('archive', snapshot.history, () => {
    const rows = snapshot.history.map(run => {
      const row = button('', async () => {
        try {
          historical = await request('details', run.id);
          select('evidence');
        } catch (error) { notice(error.message); }
      }, 'history-row');
      const title = el('span');
      title.append(el('strong', run.objective), el('small', stamp(run.createdAt)));
      row.append(title, status(el('span', null, 'status'), statusText[run.status] || run.status, run.status === 'failed' ? 'bad' : ''));
      return row;
    });
    $('history').replaceChildren(...(rows.length ? rows : [empty('No desktop shifts have been saved.')]));
  });
  changed('legacy-archive', snapshot.archives, () => {
    const rows = snapshot.archives.map(record => {
      const row = el('div', null, 'history-row');
      const title = el('div');
      title.append(el('strong', record.label), el('small', record.commits.map(commit => commit.slice(0, 10)).join(' · ')));
      row.append(title, el('span', record.commits.length + ' accepted', 'tag'));
      return row;
    });
    $('archive-list').replaceChildren(...(rows.length ? rows : [empty('No historical acceptance records.')]));
  });
}

function renderControls() {
  const run = snapshot.current;
  changed('controls', [run?.id, run?.status, run?.workerRunning, run?.deadline, run?.concurrency, snapshot.emergency], () => {
    const rows = facts([
      ['Active shift', run && active.has(run.status) ? run.objective : 'No active shift'],
      ['State', statusText[run?.status] || 'Ready'],
      ['Operating window', run ? run.minutes + ' minutes · ends ' + stamp(run.deadline) : 'Choose 15–480 minutes per shift'],
      ['Desktop concurrency', 'One owned shift; up to two isolated reviewers when memory is available'],
      ['Emergency stop', snapshot.emergency ? 'Latched. New work requires an explicit clear.' : 'Ready'],
      ['Pause behavior', 'An in-progress check may finish before the engine pauses at the next checkpoint.'],
      ['Restart behavior', 'Resume within the original window. Operational pilots reopen the same private sessions and checkpoint.'],
      ['Execution scope', 'Independent workspace, local inference, and reviewed assignments only'],
    ]);
    $('control-facts').replaceChildren(...rows.childNodes);
  });
}

const GROUP_OF = {
  command: 'overview', roster: 'agents', hierarchy: 'agents',
  tasks: 'objectives', activity: 'objectives',
  history: 'history', evidence: 'history',
  settings: 'settings', models: 'settings', providers: 'settings', controls: 'settings',
};
const GROUPS = {
  overview: { primary: 'command', tabs: [['command', 'Overview']] },
  agents: { primary: 'roster', tabs: [['roster', 'All specialists'], ['hierarchy', 'Org chart']] },
  objectives: { primary: 'tasks', tabs: [['tasks', 'Task board'], ['activity', 'Activity']] },
  history: { primary: 'history', tabs: [['history', 'Shifts'], ['evidence', 'Evidence']] },
  settings: { primary: 'settings', tabs: [['settings', 'General']],
    advanced: [['models', 'Models'], ['providers', 'Providers'], ['controls', 'Controls']] },
};
const groupMemory = {};

function tabButton(id, label, current) {
  const control = button(label, () => select(id), 'button group-tab');
  if (current) control.setAttribute('aria-pressed', 'true');
  return control;
}

function renderGroupBar() {
  const bar = $('groupbar');
  const config = GROUPS[GROUP_OF[view]];
  bar.replaceChildren();
  if (!config) { bar.hidden = true; return; }
  const advancedMember = config.advanced?.some(([id]) => id === view) || false;
  if (config.tabs.length <= 1 && !config.advanced) { bar.hidden = true; return; }
  bar.hidden = false;
  for (const [id, label] of config.tabs) bar.append(tabButton(id, label, view === id));
  if (config.advanced) {
    const details = el('details', null, 'advanced-tabs');
    details.open = advancedMember;
    details.append(el('summary', 'Advanced'));
    for (const [id, label] of config.advanced) details.append(tabButton(id, label, view === id));
    bar.append(details);
  }
}

function renderSettings() {
  const { provider, current } = snapshot;
  status($('settings-inference'), provider.connected ? 'Available' : 'Offline', provider.connected ? 'ok' : 'warn');
  $('settings-model').textContent = provider.connected
    ? 'Default model ' + provider.model + ' · ' + provider.models.length + ' installed local models.'
    : 'Ollama did not respond. Local inference is unavailable.';
  $('settings-shift').textContent = current && active.has(current.status)
    ? 'Active shift: ' + current.objective : 'No active shift.';
  $('clear-emergency-settings').disabled = busy || disconnected || !snapshot?.emergency || Boolean(current?.workerRunning);
}

function renderNav() {
  const nav = $('navigation');
  nav.replaceChildren();
  const items = advanced ? ADV_NAV : SIMPLE_NAV;
  for (const [id, label, icon] of items) {
    const control = el('button');
    control.dataset[advanced ? 'group' : 'simpleView'] = id;
    control.append(el('span', icon, null), document.createTextNode(label));
    control.querySelector('span').setAttribute('aria-hidden', 'true');
    nav.append(control);
  }
}

function applyMode() {
  document.body.classList.toggle('advanced', advanced);
  document.body.classList.toggle('simple', !advanced);
  const toggle = $('advanced-mode');
  if (toggle) toggle.checked = advanced;
}

function setMode(on) {
  advanced = on;
  try { localStorage.setItem('awf_advanced', on ? '1' : '0'); } catch (e) {}
  applyMode();
  renderNav();
  select(advanced ? 'command' : 'home');
}

function canStart() {
  return Boolean(snapshot) && !busy && !disconnected && snapshot.ready
    && !snapshot.emergency && !active.has(snapshot.current?.status);
}

function homeTaskLabel(run, task, i) {
  const [label, tone] = taskState(run, task, i);
  const map = { Verified: ['Done', 'ok'], Failed: ['Needs attention', 'bad'], Blocked: ['Needs attention', 'warn'],
    'Current assignment': ['In progress', 'live'], Verifying: ['Checking', 'live'], Queued: ['Waiting', ''],
    'No result': ['Waiting', ''], Simulated: ['Simulated', 'warn'] };
  return map[label] || [label, tone];
}

function renderHome() {
  const run = snapshot.current;
  const phase = run?.status;
  const attention = snapshot.emergency || ['blocked', 'failed', 'expired'].includes(phase);
  const box = $('home-attention');
  box.hidden = !attention;
  if (attention) {
    const actions = $('home-attention-actions');
    actions.replaceChildren();
    let title = 'Needs your attention';
    let detail = 'The workforce paused because something needs a decision.';
    if (snapshot.emergency) {
      title = 'The workforce is stopped';
      detail = 'You used the emergency stop. Clear it to let the team work again.';
      actions.append(button('Clear the stop', () => void operate(() => request('control', 'clear-emergency')), 'button primary'));
    } else if (phase === 'expired') {
      title = 'Time’s up for this shift';
      detail = 'The work was kept safe. Start a new shift to give the team more time.';
      actions.append(button('Start a new shift', () => { select('home'); $('home-objective').focus(); }, 'button primary'));
    } else {
      title = friendlyStatus[phase]?.[0] || title;
      detail = run?.detail || detail;
      actions.append(button('See what happened', () => { setMode(true); select('evidence'); }, 'button'));
      actions.append(button('Try again', () => { select('home'); $('home-objective').focus(); }, 'button primary'));
    }
    status($('home-attention-title'), title);
    $('home-attention-detail').textContent = detail;
  }

  const start = $('home-start');
  start.disabled = !canStart();
  if (busy) start.textContent = 'Working…';
  else start.textContent = 'Put the workforce to work';

  const live = $('home-live');
  const showLive = Boolean(run) && (active.has(phase) || taskPlan(run).length || run.acceptedTasks && Object.keys(run.acceptedTasks).length);
  live.hidden = !showLive;
  if (showLive) {
    const [title, tone] = friendlyStatus[phase] || [statusText[phase] || 'Ready', ''];
    status($('home-banner-title'), title, tone === 'live' ? 'live' : tone);
    $('home-banner-detail').textContent = run.objective || '';
    $('home-pause').hidden = phase !== 'running';
    $('home-resume').hidden = phase === 'running';
    $('home-pause').disabled = busy || disconnected || phase !== 'running';
    $('home-resume').disabled = busy || disconnected || !(phase === 'paused' || (phase === 'interrupted' && (run.kind === 'verify' || run.operational)));
    $('home-stop').disabled = busy || disconnected || !['running', 'paused', 'interrupted'].includes(phase);
    const plan = taskPlan(run);
    const verified = plan.filter((task, i) => homeTaskLabel(run, task, i + 1)[0] === 'Done').length;
    $('home-progress-label').textContent = plan.length ? verified + ' of ' + plan.length + ' tasks done' : 'Getting started…';
    $('home-progress').max = plan.length || 1;
    $('home-progress').value = verified;
    $('home-time').textContent = active.has(phase) ? remaining(run.deadline) : '';
    const list = $('home-task-list');
    list.replaceChildren(...plan.map((task, i) => {
      const [label, tone] = homeTaskLabel(run, task, i + 1);
      const li = el('li', null, 'task-item');
      li.append(el('span', task.title, 'task-title'), status(el('span', null, 'status'), label, tone));
      return li;
    }));
  }

  const grid = $('home-agents');
  const workers = (run?.operationalAgents || []).filter(agent => agent.operational);
  if (!workers.length) {
    grid.replaceChildren(empty('No one is working right now. Assign work above to get started.'));
  } else {
    const cards = workers.map(agent => {
      const card = el('div', null, 'agent-card');
      const role = friendlyRole[agent.role] || 'Working';
      card.append(el('strong', role), el('small', agent.id ? 'Agent ' + agent.id : 'Specialist'));
      const doing = friendlyAgent[agent.status] || agent.status || 'Ready';
      card.append(status(el('span', null, 'status'), doing, agent.status === 'Responded' ? 'ok' : agent.status === 'Turn in flight' ? 'live' : ''));
      const task = taskPlan(run)[(run.task || 1) - 1];
      if (task && agent.role === 'implementation') card.append(el('small', 'On: ' + task.title, 'hint'));
      return card;
    });
    grid.replaceChildren(...cards);
  }

  const done = $('home-done');
  const accepted = Object.values(run?.acceptedTasks || {});
  const finished = snapshot.history.filter(item => item.status === 'completed');
  const rows = [];
  for (const commit of accepted) {
    const row = el('div', null, 'done-row');
    row.append(status(el('span', null, 'status'), 'Task completed', 'ok'));
    rows.push(row);
  }
  for (const item of finished) {
    const row = el('div', null, 'done-row');
    row.append(el('span', item.objective, 'done-title'), status(el('span', null, 'status'), 'Completed', 'ok'));
    rows.push(row);
  }
  done.replaceChildren(...(rows.length ? rows : [empty('Nothing completed yet. Finished work will appear here.')]));
}

function drawView() {
  if (!snapshot) return;
  if (view === 'home') renderHome();
  if (view === 'command') overview();
  if (view === 'hierarchy') changed('chart-profiles', snapshot.agents, orgChart);
  if (view === 'roster') roster();
  if (view === 'tasks') renderTasks();
  if (view === 'activity') renderActivity();
  if (view === 'models') renderModels();
  if (view === 'providers') renderProviders();
  if (view === 'evidence') renderEvidence();
  if (view === 'history') renderArchive();
  if (view === 'controls') renderControls();
  if (view === 'settings') renderSettings();
}

function draw() {
  setupHeader();
  drawView();
  setupForm();
}

function select(target) {
  if (view !== target) closeInspector(false);
  view = target;
  if (advanced && GROUP_OF[target]) groupMemory[GROUP_OF[target]] = target;
  for (const control of $('navigation').querySelectorAll('button')) {
    const on = advanced ? control.dataset.group === GROUP_OF[view] : control.dataset.simpleView === view;
    if (on) control.setAttribute('aria-current', 'page');
    else control.removeAttribute('aria-current');
  }
  for (const section of document.querySelectorAll('.view')) section.hidden = section.id !== view + '-view';
  if (target === 'hierarchy') renders.delete('chart-profiles');
  if (advanced) renderGroupBar();
  else { $('groupbar').hidden = true; $('groupbar').replaceChildren(); }
  window.scrollTo(0, 0);
  drawView();
}

async function refresh() {
  if (loading) return;
  loading = true;
  try {
    snapshot = await request('snapshot');
    if (disconnected) notice();
    disconnected = false;
    draw();
  } catch (error) {
    disconnected = true;
    notice('Could not refresh local state. ' + error.message);
    setupHeader();
    setupForm();
  } finally {
    loading = false;
  }
}

function shiftInput() {
  const kind = $('objective-form').querySelector('[name=kind]:checked').value;
  return { kind, objective: $('objective').value.trim(), minutes: Number($('minutes').value),
    ...(kind === 'pilot' ? { model: $('pilot-model').value, concurrency: Number($('concurrency').value) } : {}) };
}

function setupForm() {
  if (!$('objective-dialog').open || !snapshot) return;
  const provider = snapshot.provider;
  const formModel = $('pilot-model');
  const kind = shiftInput().kind;
  const choices = provider.routable;
  changed('pilot-options', [choices, provider.model], () => {
    const previous = formModel.value;
    formModel.replaceChildren(...(choices.length ? choices.map(model => el('option', model)) : [el('option', 'No eligible model installed')]));
    if (choices.length) formModel.value = choices.includes(previous) ? previous : choices.includes(provider.model) ? provider.model : choices[0];
    formModel.disabled = !choices.length;
  });
  const input = shiftInput();
  const pilot = kind === 'pilot';
  $('mode-help').textContent = pilot ? 'Runs reviewed assignments using the selected local model and independent verification.' :
    'Runs the pinned project’s typecheck, checkpoint rules, and catalog tests.';
  $('model-field').hidden = !pilot;
  $('concurrency-field').hidden = !pilot;
  const approved = planKey === JSON.stringify(input);
  $('preview-panel').hidden = !approved;
  const unableToStart = disconnected || snapshot.emergency || active.has(snapshot.current?.status) || !snapshot.ready;
  $('preview').disabled = busy || unableToStart;
  $('start').disabled = busy || unableToStart || !approved || (pilot && !provider.openCode);
}

async function operate(action, errorTarget = notice) {
  if (busy) return;
  busy = true;
  draw();
  try {
    await action();
  } catch (error) {
    errorTarget(error.message);
  } finally {
    busy = false;
    draw();
    await refresh();
  }
}

$('navigation').addEventListener('click', event => {
  const simple = event.target.closest('[data-simple-view]');
  if (simple) { historical = null; select(simple.dataset.simpleView); return; }
  const destination = event.target.closest('[data-group]');
  if (!destination) return;
  historical = null;
  const group = destination.dataset.group;
  select(groupMemory[group] || GROUPS[group].primary);
});
document.addEventListener('click', event => {
  const destination = event.target.closest('[data-go]');
  if (destination) select(destination.dataset.go);
  const taskTab = event.target.closest('[data-task-view]');
  if (taskTab) {
    taskView = taskTab.dataset.taskView;
    for (const control of document.querySelectorAll('[data-task-view]')) control.setAttribute('aria-pressed', control === taskTab);
    renderTasks();
  }
  const activityTab = event.target.closest('[data-activity-mode]');
  if (activityTab) {
    activityMode = activityTab.dataset.activityMode;
    for (const control of document.querySelectorAll('[data-activity-mode]')) control.setAttribute('aria-pressed', control === activityTab);
    renderActivity();
  }
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  $('workspace').focus();
});
$('inspector-close').addEventListener('click', () => closeInspector());
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]') && !$('inspector').hidden) closeInspector();
});
$('agent-search').addEventListener('input', filterChart);
$('zoom-in').addEventListener('click', () => { zoomFactor = Math.min(2.5, zoomFactor * 1.2); orgChart(); });
$('zoom-out').addEventListener('click', () => { zoomFactor = Math.max(.6, zoomFactor / 1.2); orgChart(); });
$('fit-chart').addEventListener('click', () => { zoomFactor = 1; orgChart(); });
let lastSize;
new ResizeObserver(([entry]) => {
  if (view !== 'hierarchy' || !snapshot) return;
  const size = entry.contentRect.width + 'x' + entry.contentRect.height;
  if (lastSize === size) return;
  lastSize = size;
  orgChart();
}).observe($('chart'));

$('activity-filter').addEventListener('input', renderActivity);
$('jump-latest').addEventListener('click', jumpToLatest);
$('follow-activity').addEventListener('change', () => { if ($('follow-activity').checked) jumpToLatest(); });
$('activity-feed').addEventListener('mouseenter', () => { hovered = true; });
$('activity-feed').addEventListener('mouseleave', () => { hovered = false; });

function openObjective() {
  $('form-status').textContent = '';
  $('objective-dialog').showModal();
  setupForm();
  $('objective').focus();
}
$('new-objective').addEventListener('click', openObjective);
$('new-objective-inline').addEventListener('click', openObjective);
$('objective-close').addEventListener('click', () => $('objective-dialog').close());
$('objective-form').addEventListener('input', event => {
  if (event.target.name === 'kind') {
    const kind = shiftInput().kind;
    if (!$('objective').value.trim() || $('objective').value === defaults[previousKind]) $('objective').value = defaults[kind];
    previousKind = kind;
  }
  planKey = undefined;
  $('form-status').textContent = '';
  setupForm();
});
$('objective-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = shiftInput();
  const key = JSON.stringify(input);
  planKey = undefined;
  $('form-status').textContent = 'Checking the scope with Python…';
  void operate(async () => {
    const plan = await request('preview', input);
    if (JSON.stringify(shiftInput()) !== key) return;
    planKey = key;
    $('plan-preview').replaceChildren(...plan.map(task => el('li', task.title +
      (task.dependsOn?.length ? ' (after ' + task.dependsOn.map(id => '#' + id).join(', ') + ')' : ''))));
    const pilot = input.kind === 'pilot';
    $('form-status').textContent = pilot && !snapshot.provider.openCode
      ? 'Plan ready. The approved local OpenCode executable is required to start.'
      : pilot && !snapshot.provider.models.includes(input.model)
        ? 'The preferred model is unavailable. The engine will look for an approved local alternative.'
        : 'Review the plan, then start the shift.';
  }, error => { $('form-status').textContent = error; });
});
$('start').addEventListener('click', () => {
  const input = shiftInput();
  if (planKey !== JSON.stringify(input)) return;
  void operate(async () => {
    await request('start', input);
    planKey = undefined;
    historical = null;
    $('objective-dialog').close();
    select('tasks');
  }, error => { $('form-status').textContent = error; });
});
for (const action of ['pause', 'resume']) $(action).addEventListener('click', () => {
  notice();
  void operate(() => request('control', action));
});
$('emergency-stop').addEventListener('click', async () => {
  notice();
  try { await request('control', 'emergency-stop'); await refresh(); }
  catch (error) { notice(error.message); }
});
$('clear-emergency').addEventListener('click', () => void operate(() => request('control', 'clear-emergency')));
$('clear-emergency-settings').addEventListener('click', () => void operate(() => request('control', 'clear-emergency')));
$('stop').addEventListener('click', () => {
  $('stop-objective').textContent = snapshot.current.objective;
  $('stop-dialog').returnValue = 'cancel';
  $('stop-dialog').showModal();
});
$('stop-dialog').addEventListener('close', () => {
  if ($('stop-dialog').returnValue === 'stop') void operate(() => request('control', 'stop'));
});
$('open-files').addEventListener('click', () => {
  const id = selectedRun()?.id;
  if (id) void operate(() => request('openEvidence', id));
});
$('open-archive').addEventListener('click', () => void operate(() => request('openEvidence', 'archive')));

const providerPicker = $('provider-preset');
const customName = $('custom-provider-name');
const customApi = $('custom-provider-api');
const customPort = $('custom-provider-port');
const customModel = $('custom-provider-model');
const customCheck = $('custom-provider-check');
const customStatus = $('custom-provider-status');
let customProviderId = null;
let customChecked = false;
let customPending = false;

function renderSavedProviders(entries) {
  changed('saved-provider-options', entries, () => {
    const selected = providerPicker.value;
    const options = $('saved-provider-options');
    options.replaceChildren(...entries.map(entry => {
      const option = el('option', entry.name);
      option.value = entry.id;
      return option;
    }));
    options.hidden = !entries.length;
    providerPicker.value = selected;
    if (selected && !providerPicker.value) showProviderPreset();
  });
}

function updateCustomProviderActions() {
  const locked = active.has(snapshot?.current?.status) || snapshot?.emergency || snapshot?.providers.custom.warning;
  providerPicker.disabled = customPending;
  customApi.disabled = customPending;
  customPort.disabled = customPending;
  customCheck.disabled = customPending;
  customModel.disabled = customPending || !customChecked;
  $('custom-provider-save').disabled = customPending || locked || !customChecked || !customName.value.trim() || !customModel.value;
}

function resetCustomCheck(model = '') {
  customChecked = false;
  delete customCheck.dataset.connection;
  customCheck.textContent = 'Check connection';
  customModel.replaceChildren(new Option(model || 'Check the connection to list models', model));
  $('custom-provider-address').textContent = 'Server address: http://127.0.0.1:' + customPort.value;
  updateCustomProviderActions();
}

function showProviderPreset() {
  const selected = providerPicker.value;
  for (const preset of ['ollama', 'copilot', 'cloudflare']) {
    $(preset + '-card').hidden = preset !== selected;
  }
  const entry = snapshot?.providers.custom.entries.find(item => item.id === selected);
  const showCustom = selected === 'new' || Boolean(entry);
  $('custom-provider-card').hidden = !showCustom;
  if (!showCustom) return;

  customProviderId = entry?.id ?? null;
  $('custom-provider-title').textContent = entry ? 'Edit local provider' : 'New local provider';
  customName.value = entry?.name ?? '';
  customApi.value = entry?.api ?? 'ollama';
  customPort.value = entry?.port ?? '11434';
  customStatus.textContent = snapshot?.providers.custom.warning ?? (entry ? 'Saved. Check the connection to confirm availability.' : '');
  resetCustomCheck(entry?.model);
}

providerPicker.addEventListener('change', showProviderPreset);
customName.addEventListener('input', updateCustomProviderActions);
customModel.addEventListener('change', updateCustomProviderActions);
customApi.addEventListener('change', () => {
  customPort.value = customApi.value === 'ollama' ? '11434' : '1234';
  customStatus.textContent = '';
  resetCustomCheck();
});
customPort.addEventListener('input', () => {
  customStatus.textContent = '';
  resetCustomCheck();
});
customCheck.addEventListener('click', async () => {
  if (!customPort.reportValidity()) return;
  const previousModel = customModel.value;
  resetCustomCheck(previousModel);
  customPending = true;
  updateCustomProviderActions();
  customStatus.textContent = '';
  customCheck.textContent = 'Checking…';
  try {
    const models = await request('checkCustomProvider', { api: customApi.value, port: Number(customPort.value) });
    customModel.replaceChildren(new Option('Choose a model', ''), ...models.map(model => new Option(model, model)));
    const missing = previousModel && !models.includes(previousModel);
    customModel.value = missing ? '' : previousModel || models[0];
    customChecked = true;
    customCheck.dataset.connection = 'verified';
    customCheck.textContent = '✓ Connection works';
    customStatus.textContent = missing ? 'The saved model is unavailable. Choose a model from the list.'
      : 'The server returned ' + models.length + (models.length === 1 ? ' model.' : ' models.');
  } catch (error) {
    customCheck.textContent = 'Check again';
    customStatus.textContent = error.message;
  } finally {
    customPending = false;
    updateCustomProviderActions();
  }
});

$('custom-provider-form').addEventListener('submit', async event => {
  event.preventDefault();
  if ($('custom-provider-save').disabled) return;
  customPending = true;
  updateCustomProviderActions();
  try {
    const result = await request('saveCustomProvider', { id: customProviderId, name: customName.value,
      api: customApi.value, port: Number(customPort.value), model: customModel.value });
    snapshot.providers.custom.entries = result.entries;
    renderSavedProviders(result.entries);
    customProviderId = result.entry.id;
    providerPicker.value = customProviderId;
    customName.value = result.entry.name;
    $('custom-provider-title').textContent = 'Edit local provider';
    customStatus.textContent = 'Provider saved.';
  } catch (error) {
    customStatus.textContent = error.message;
  } finally {
    customPending = false;
    updateCustomProviderActions();
  }
});
const connectionButton = $('ollama-probe');
let checkedModel;

function resetConnectionButton(label = 'Check connection') {
  checkedModel = undefined;
  delete connectionButton.dataset.connection;
  connectionButton.textContent = label;
}

for (const id of ['ollama-model', 'ollama-enabled']) {
  $(id).addEventListener('change', () => {
    resetConnectionButton();
    $('ollama-status').textContent = 'Save your changes to set the workforce default.';
  });
}

connectionButton.addEventListener('click', async () => {
  const model = $('ollama-model').value;
  const enabled = $('ollama-enabled').checked;
  connectionButton.disabled = true;
  resetConnectionButton('Checking…');
  try {
    const result = await request('probeProvider', 'ollama');
    await refresh();
    if (model !== $('ollama-model').value || enabled !== $('ollama-enabled').checked) {
      if (connectionButton.textContent === 'Checking…') resetConnectionButton();
      return;
    }
    const message = !result.connected ? 'Ollama did not respond on this computer.'
      : !result.models.includes(model) ? 'Ollama responded. The selected model is not installed.'
        : !enabled ? 'Ollama responded. Turn on Local AI to use it.' : '';
    if (message) {
      resetConnectionButton('Check again');
      $('ollama-status').textContent = message;
      return;
    }
    checkedModel = model;
    connectionButton.dataset.connection = 'verified';
    connectionButton.textContent = '✓ Connection works';
    $('ollama-status').textContent = 'Ollama responded and ' + model + ' is installed.';
  } catch (error) {
    resetConnectionButton('Check again');
    $('ollama-status').textContent = error.message;
  } finally {
    connectionButton.disabled = false;
  }
});
$('ollama-save').addEventListener('click', () => {
  const input = { version: 1,
    ollama: { enabled: $('ollama-enabled').checked, model: $('ollama-model').value,
      allowed: [...$('ollama-model').options].map(option => option.value) },
    cloudflare: { account: snapshot.providers.cloudflare.account, model: snapshot.providers.cloudflare.model } };
  void operate(async () => {
    await request('saveProviders', input);
    await refresh();
    resetConnectionButton();
    $('ollama-status').textContent = 'Settings saved. Check the connection to confirm they work.';
  }, error => { $('ollama-status').textContent = error; });
});
$('cloudflare-status').addEventListener('click', () => {
  const account = $('cloudflare-account').value.trim();
  if (!account) { $('cloudflare-status-text').textContent = 'Enter a valid Cloudflare account ID first.'; return; }
  void operate(async () => {
    await request('saveProviders', { version: 1,
      ollama: { enabled: snapshot.providers.ollama.enabled, model: snapshot.providers.ollama.model, allowed: snapshot.providers.ollama.allowed },
      cloudflare: { account, model: snapshot.providers.cloudflare.model } });
    const result = await request('providerCredential', 'status');
    $('cloudflare-status-text').textContent = result.stored ? 'A replacement token is stored in Windows Credential Manager.' : 'No token is stored.';
  });
});
$('cloudflare-store').addEventListener('click', () => {
  const account = $('cloudflare-account').value.trim();
  if (!account) { $('cloudflare-status-text').textContent = 'Enter a valid Cloudflare account ID first.'; return; }
  void operate(async () => {
    await request('saveProviders', { version: 1,
      ollama: { enabled: snapshot.providers.ollama.enabled, model: snapshot.providers.ollama.model, allowed: snapshot.providers.ollama.allowed },
      cloudflare: { account, model: snapshot.providers.cloudflare.model } });
    const result = await request('providerCredential', 'prompt');
    $('cloudflare-status-text').textContent = result.cancelled ? 'Credential prompt cancelled.' : result.stored
      ? 'Token stored in Windows Credential Manager. Cloud inference remains locked.' : 'No token was stored.';
  });
});
$('cloudflare-forget').addEventListener('click', () => {
  const account = $('cloudflare-account').value.trim();
  if (!account) { $('cloudflare-status-text').textContent = 'Enter a valid Cloudflare account ID first.'; return; }
  void operate(async () => {
    await request('saveProviders', { version: 1,
      ollama: { enabled: snapshot.providers.ollama.enabled, model: snapshot.providers.ollama.model, allowed: snapshot.providers.ollama.allowed },
      cloudflare: { account, model: snapshot.providers.cloudflare.model } });
    await request('providerCredential', 'forget');
    $('cloudflare-status-text').textContent = 'Stored token forgotten.';
  });
});
async function startFromHome() {
  const text = $('home-objective').value.trim();
  if (text.length < 10) { $('home-form-status').textContent = 'Describe the work in a sentence first.'; $('home-objective').focus(); return; }
  const input = { kind: 'pilot', objective: text, minutes: 60,
    model: snapshot.provider.model, concurrency: 2 };
  await operate(async () => {
    await request('start', input);
    historical = null;
    $('home-objective').value = '';
    select('home');
  }, error => { $('home-form-status').textContent = plainError(error.message); });
}
$('home-start').addEventListener('click', startFromHome);
$('home-objective').addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); startFromHome(); }
});
$('home-pause').addEventListener('click', () => { notice(); void operate(() => request('control', 'pause')); });
$('home-resume').addEventListener('click', () => { notice(); void operate(() => request('control', 'resume')); });
$('home-stop').addEventListener('click', () => {
  if (!snapshot?.current) return;
  $('stop-objective').textContent = snapshot.current.objective;
  $('stop-dialog').returnValue = 'cancel';
  $('stop-dialog').showModal();
});
$('advanced-mode').addEventListener('change', event => setMode(event.target.checked));

applyMode();
renderNav();
select(advanced ? 'command' : 'home');
void refresh();
setInterval(refresh, 1300);
