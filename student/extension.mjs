// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
const MODE_LABELS = Object.freeze({
  connected: '연결됨',
  demo: '예제 자료',
  disconnected: '연결 없음',
  unknown: '확인 불가',
});

const DEVICE_STATUS_LABELS = Object.freeze({
  compliant: '보안 기준 충족',
  noncompliant: '보안 기준 미충족',
  unknown: '확인 불가',
});

const SESSION_STATUS_LABELS = Object.freeze({
  active: '활성',
  expired: '만료',
  revoked: '철회됨',
  unknown: '확인 불가',
});

function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function getModeLabel(mode) {
  if (typeof mode === 'string' && Object.hasOwn(MODE_LABELS, mode)) {
    return MODE_LABELS[mode];
  }
  if (typeof mode === 'string' && mode.trim()) {
    return mode.trim();
  }
  return MODE_LABELS.unknown;
}

function normalizeStatus(status) {
  if (status === 'loading' || status === 'ok' || status === 'error') {
    return status;
  }
  return 'unknown';
}

function createStatusBadge(kind, rawStatus) {
  const labels = kind === 'device' ? DEVICE_STATUS_LABELS : SESSION_STATUS_LABELS;
  const key = typeof rawStatus === 'string' && Object.hasOwn(labels, rawStatus) ? rawStatus : 'unknown';
  const label = labels[key];

  const wrap = createEl('span', `identity-status-wrap identity-status-${key}`);
  wrap.setAttribute(`data-${kind}-status`, key);
  wrap.style.display = 'inline-flex';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '6px';
  wrap.style.flexWrap = 'wrap';

  const isDanger = key === 'noncompliant' || key === 'revoked';
  const isWarning = key === 'expired';
  const isUnknown = key === 'unknown';

  if (isDanger || isWarning) {
    const alertTag = createEl('span', 'identity-status-alert', '주의');
    alertTag.style.fontWeight = '700';
    alertTag.style.fontSize = '0.85em';
    alertTag.style.padding = '1px 6px';
    alertTag.style.borderRadius = '4px';
    alertTag.style.color = '#ffffff';
    alertTag.style.backgroundColor = isDanger ? '#b42318' : '#c2410c';
    wrap.appendChild(alertTag);
  }

  const badge = createEl('span', `identity-badge identity-badge-${key}`, label);
  badge.style.display = 'inline-block';
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '4px';
  badge.style.fontWeight = '600';
  badge.style.fontSize = '0.9em';
  badge.style.border = '1px solid';

  if (isDanger) {
    badge.style.color = '#912018';
    badge.style.backgroundColor = '#fef3f2';
    badge.style.borderColor = '#d92d20';
    badge.setAttribute('data-abnormal', 'true');
  } else if (isWarning) {
    badge.style.color = '#9a3412';
    badge.style.backgroundColor = '#fff7ed';
    badge.style.borderColor = '#ea580c';
    badge.setAttribute('data-abnormal', 'true');
  } else if (isUnknown) {
    badge.style.color = '#5c3d00';
    badge.style.backgroundColor = '#fffaeb';
    badge.style.borderColor = '#d97706';
    badge.style.borderStyle = 'dashed';
  } else {
    badge.style.color = '#065f46';
    badge.style.backgroundColor = '#ecfdf5';
    badge.style.borderColor = '#10b981';
  }

  wrap.appendChild(badge);
  return wrap;
}

function createSectionShell(sectionKey, title, resource) {
  const status = normalizeStatus(resource?.status);
  const modeKey = typeof resource?.mode === 'string' && resource.mode.trim() ? resource.mode.trim() : 'unknown';
  const modeLabel = getModeLabel(resource?.mode);

  const section = createEl('section', `student-identity-section student-identity-${sectionKey}`);
  section.setAttribute('aria-label', title);
  section.setAttribute('data-section', sectionKey);
  section.setAttribute('data-status', status);
  section.setAttribute('data-mode', modeKey);
  section.style.padding = '12px';
  section.style.border = '1px solid #d0d5dd';
  section.style.borderRadius = '8px';
  section.style.display = 'grid';
  section.style.gap = '8px';

  const header = createEl('div', 'student-identity-head');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.alignItems = 'center';
  header.style.gap = '8px';
  header.style.flexWrap = 'wrap';

  const heading = createEl('h4', 'student-identity-title', title);
  heading.style.margin = '0';
  header.appendChild(heading);

  const modeBadge = createEl('span', `student-mode-badge student-mode-${modeKey}`, `자료 상태: ${modeLabel}`);
  modeBadge.setAttribute('data-mode-label', modeLabel);
  modeBadge.style.fontSize = '0.85em';
  modeBadge.style.fontWeight = '600';
  modeBadge.style.padding = '2px 8px';
  modeBadge.style.borderRadius = '4px';
  modeBadge.style.border = '1px solid #98a2b3';
  if (modeKey === 'demo') {
    modeBadge.style.color = '#1e3a8a';
    modeBadge.style.backgroundColor = '#eff6ff';
    modeBadge.style.borderColor = '#3b82f6';
  } else if (modeKey === 'disconnected') {
    modeBadge.style.color = '#912018';
    modeBadge.style.backgroundColor = '#fef3f2';
    modeBadge.style.borderColor = '#d92d20';
  } else if (modeKey === 'unknown') {
    modeBadge.style.color = '#5c3d00';
    modeBadge.style.backgroundColor = '#fffaeb';
    modeBadge.style.borderColor = '#d97706';
    modeBadge.style.borderStyle = 'dashed';
  }
  header.appendChild(modeBadge);

  section.appendChild(header);
  return { section, status };
}

function appendStateBody(section, status, resource, clearNoticeText) {
  if (status === 'loading') {
    const p = createEl('p', 'student-identity-loading', '불러오는 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    section.appendChild(p);
    return true;
  }

  if (status === 'error') {
    const rawMsg = resource?.error?.message;
    const message = typeof rawMsg === 'string' && rawMsg.trim()
      ? rawMsg.trim()
      : '오류 세부 정보를 확인할 수 없습니다.';
    const box = createEl('div', 'student-identity-error');
    box.setAttribute('role', 'alert');
    box.style.padding = '8px 10px';
    box.style.borderRadius = '6px';
    box.style.border = '1px solid #d92d20';
    box.style.backgroundColor = '#fef3f2';
    box.style.color = '#912018';
    box.style.display = 'grid';
    box.style.gap = '4px';

    const msgLine = createEl('p', 'student-identity-error-message', `연결 실패: ${message}`);
    msgLine.style.margin = '0';
    msgLine.style.fontWeight = '600';
    box.appendChild(msgLine);

    if (clearNoticeText) {
      const note = createEl('p', 'student-identity-error-note', clearNoticeText);
      note.style.margin = '0';
      note.style.fontSize = '0.9em';
      box.appendChild(note);
    }

    section.appendChild(box);
    return true;
  }

  if (status !== 'ok') {
    const p = createEl('p', 'student-identity-unknown', '확인 불가');
    p.style.margin = '0';
    section.appendChild(p);
    return true;
  }

  return false;
}

function createFieldRow(dl, labelText, valueNodes) {
  const dt = createEl('dt', 'student-identity-dt', labelText);
  dt.style.fontWeight = '600';
  const dd = createEl('dd', 'student-identity-dd');
  dd.style.margin = '0';
  dd.style.display = 'flex';
  dd.style.alignItems = 'center';
  dd.style.gap = '8px';
  dd.style.flexWrap = 'wrap';
  for (const node of valueNodes) {
    dd.appendChild(node);
  }
  dl.appendChild(dt);
  dl.appendChild(dd);
}

function renderMeSection(me) {
  const { section, status } = createSectionShell('me', '현재 로그인 계정', me);
  if (appendStateBody(section, status, me, '현재 값을 확인할 수 없어 이전 사용자 정보는 표시하지 않습니다.')) {
    return section;
  }

  const data = me?.data;
  if (!data || typeof data !== 'object') {
    section.appendChild(createEl('p', 'student-identity-unknown', '확인 불가: 로그인 정보 형식이 올바르지 않습니다.'));
    return section;
  }

  const dl = createEl('dl', 'student-identity-dl');
  dl.style.margin = '0';
  dl.style.display = 'grid';
  dl.style.gridTemplateColumns = 'auto 1fr';
  dl.style.gap = '6px 12px';

  const userLabel = typeof data.user?.label === 'string' && data.user.label.trim() ? data.user.label.trim() : '확인 불가';
  const userId = typeof data.user?.id === 'string' && data.user.id.trim() ? data.user.id.trim() : '확인 불가';
  createFieldRow(dl, '사용자', [
    createEl('span', 'student-identity-user-label', userLabel),
    createEl('span', 'student-identity-id', `ID: ${userId}`),
  ]);

  const deviceLabel = typeof data.device?.label === 'string' && data.device.label.trim() ? data.device.label.trim() : '확인 불가';
  const deviceId = typeof data.device?.id === 'string' && data.device.id.trim() ? data.device.id.trim() : '확인 불가';
  createFieldRow(dl, '현재 기기', [
    createEl('span', 'student-identity-device-label', deviceLabel),
    createEl('span', 'student-identity-id', `ID: ${deviceId}`),
    createStatusBadge('device', data.device?.status),
  ]);

  const sessionId = typeof data.session?.id === 'string' && data.session.id.trim() ? data.session.id.trim() : '확인 불가';
  createFieldRow(dl, '현재 세션', [
    createEl('span', 'student-identity-id', `ID: ${sessionId}`),
    createStatusBadge('session', data.session?.status),
  ]);

  section.appendChild(dl);
  return section;
}

function renderDevicesSection(devices) {
  const { section, status } = createSectionShell('devices', '등록된 기기 목록', devices);
  if (appendStateBody(section, status, devices, '현재 기기 목록을 확인할 수 없어 이전 기기 정보는 표시하지 않습니다.')) {
    return section;
  }

  if (!Array.isArray(devices?.data)) {
    section.appendChild(createEl('p', 'student-identity-unknown', '확인 불가: 기기 목록 형식이 올바르지 않습니다.'));
    return section;
  }

  if (devices.data.length === 0) {
    section.appendChild(createEl('p', 'student-identity-empty', '표시할 기기가 없습니다.'));
    return section;
  }

  const ul = createEl('ul', 'student-identity-list');
  ul.style.margin = '0';
  ul.style.paddingLeft = '18px';
  ul.style.display = 'grid';
  ul.style.gap = '6px';

  for (const device of devices.data) {
    const li = createEl('li', 'student-identity-item');
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.gap = '8px';
    li.style.flexWrap = 'wrap';

    const label = typeof device?.label === 'string' && device.label.trim() ? device.label.trim() : '확인 불가';
    const id = typeof device?.id === 'string' && device.id.trim() ? device.id.trim() : '확인 불가';
    li.appendChild(createEl('span', 'student-identity-device-label', label));
    li.appendChild(createEl('span', 'student-identity-id', `ID: ${id}`));
    li.appendChild(createStatusBadge('device', device?.status));
    ul.appendChild(li);
  }

  section.appendChild(ul);
  return section;
}

function renderSessionsSection(sessions) {
  const { section, status } = createSectionShell('sessions', '로그인 세션 목록', sessions);
  if (appendStateBody(section, status, sessions, '현재 세션 목록을 확인할 수 없어 이전 세션 정보는 표시하지 않습니다.')) {
    return section;
  }

  if (!Array.isArray(sessions?.data)) {
    section.appendChild(createEl('p', 'student-identity-unknown', '확인 불가: 세션 목록 형식이 올바르지 않습니다.'));
    return section;
  }

  if (sessions.data.length === 0) {
    section.appendChild(createEl('p', 'student-identity-empty', '표시할 세션이 없습니다.'));
    return section;
  }

  const ul = createEl('ul', 'student-identity-list');
  ul.style.margin = '0';
  ul.style.paddingLeft = '18px';
  ul.style.display = 'grid';
  ul.style.gap = '6px';

  for (const session of sessions.data) {
    const li = createEl('li', 'student-identity-item');
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.gap = '8px';
    li.style.flexWrap = 'wrap';

    const id = typeof session?.id === 'string' && session.id.trim() ? session.id.trim() : '확인 불가';
    li.appendChild(createEl('span', 'student-identity-id', `ID: ${id}`));
    li.appendChild(createStatusBadge('session', session?.status));
    ul.appendChild(li);
  }

  section.appendChild(ul);
  return section;
}

const DECISION_META = Object.freeze({
  allow: Object.freeze({
    title: '접근 허용(allow)',
    badge: '허용',
    note: '정책상 접근 허용(allow) 판정입니다. 실제 업무 앱 접속 성공을 보장하지 않습니다.',
    color: '#065f46',
    bg: '#ecfdf5',
    border: '#10b981',
    borderStyle: 'solid',
    role: 'status',
  }),
  deny: Object.freeze({
    title: '접근 거부(deny)',
    badge: '거부',
    note: '정책상 접근 거부(deny) 판정입니다. 이 앱 접속은 허용되지 않았습니다.',
    color: '#912018',
    bg: '#fef3f2',
    border: '#d92d20',
    borderStyle: 'solid',
    role: 'alert',
  }),
  challenge: Object.freeze({
    title: '추가 확인 필요(challenge)',
    badge: '주의',
    note: '추가 인증 또는 확인이 필요합니다. 이 앱이 확인 절차를 대신 수행하지 않으며, 아직 허용되지 않았습니다.',
    color: '#9a3412',
    bg: '#fff7ed',
    border: '#ea580c',
    borderStyle: 'solid',
    role: 'alert',
  }),
  unknown: Object.freeze({
    title: '판정 확인 불가(unknown)',
    badge: '확인 불가',
    note: '판정을 확인할 수 없습니다. 허용되지 않음 상태이며 정상 접속으로 간주하지 마세요.',
    color: '#5c3d00',
    bg: '#fffaeb',
    border: '#d97706',
    borderStyle: 'dashed',
    role: 'alert',
  }),
});

function normalizeDecisionStatus(status) {
  if (status === 'idle' || status === 'loading' || status === 'ok' || status === 'error') {
    return status;
  }
  return 'unknown';
}

function createDecisionRow(dl, term, valueText) {
  const dt = createEl('dt', 'student-decision-dt', term);
  dt.style.fontWeight = '600';
  const dd = createEl('dd', 'student-decision-dd', valueText);
  dd.style.margin = '0';
  dd.style.wordBreak = 'break-word';
  dl.appendChild(dt);
  dl.appendChild(dd);
}

function renderDecisionView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const status = normalizeDecisionStatus(safeInput.status);
  const rawMode = typeof safeInput.mode === 'string' && safeInput.mode.trim() ? safeInput.mode.trim() : null;
  const modeKey = rawMode || 'unknown';
  const modeLabel = getModeLabel(rawMode);
  const fallbackAppId = typeof safeInput.appId === 'string' && safeInput.appId.trim() ? safeInput.appId.trim() : null;

  const root = createEl('section', 'student-decision-view');
  root.setAttribute('data-student-component', 'decision');
  root.setAttribute('data-status', status);
  root.setAttribute('data-mode', modeKey);
  root.setAttribute('aria-label', '업무 앱 접근 판정 결과');
  if (fallbackAppId) root.setAttribute('data-app-id', fallbackAppId);
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '10px';

  const header = createEl('div', 'student-decision-head');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.alignItems = 'center';
  header.style.gap = '8px';
  header.style.flexWrap = 'wrap';

  const heading = createEl('h4', 'student-decision-title', '업무 앱 접근 판정');
  heading.style.margin = '0';
  header.appendChild(heading);

  if (status !== 'idle' || rawMode !== null) {
    const modeBadge = createEl('span', `student-mode-badge student-mode-${modeKey}`, `자료 상태: ${modeLabel}`);
    modeBadge.setAttribute('data-mode-label', modeLabel);
    modeBadge.style.fontSize = '0.85em';
    modeBadge.style.fontWeight = '600';
    modeBadge.style.padding = '2px 8px';
    modeBadge.style.borderRadius = '4px';
    modeBadge.style.border = '1px solid #98a2b3';
    if (modeKey === 'demo') {
      modeBadge.style.color = '#1e3a8a';
      modeBadge.style.backgroundColor = '#eff6ff';
      modeBadge.style.borderColor = '#3b82f6';
    } else if (modeKey === 'disconnected') {
      modeBadge.style.color = '#912018';
      modeBadge.style.backgroundColor = '#fef3f2';
      modeBadge.style.borderColor = '#d92d20';
    } else if (modeKey === 'unknown') {
      modeBadge.style.color = '#5c3d00';
      modeBadge.style.backgroundColor = '#fffaeb';
      modeBadge.style.borderColor = '#d97706';
      modeBadge.style.borderStyle = 'dashed';
    }
    header.appendChild(modeBadge);
  }
  root.appendChild(header);

  if (status === 'idle') {
    root.setAttribute('data-decision', 'none');
    const p = createEl('p', 'student-decision-idle', '앱을 골라 접속을 요청하세요.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    root.appendChild(p);
    return root;
  }

  if (status === 'loading') {
    root.setAttribute('data-decision', 'pending');
    const p = createEl('p', 'student-decision-loading', '판정 확인 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    p.style.fontWeight = '600';
    root.appendChild(p);
    if (fallbackAppId) {
      const targetLine = createEl('p', 'student-decision-app', `요청 앱 ID: ${fallbackAppId}`);
      targetLine.style.margin = '0';
      root.appendChild(targetLine);
    }
    return root;
  }

  if (status === 'error') {
    root.setAttribute('data-decision', 'error');
    const rawMsg = safeInput.error?.message;
    const message = typeof rawMsg === 'string' && rawMsg.trim()
      ? rawMsg.trim()
      : '오류 세부 정보를 확인할 수 없습니다.';

    const box = createEl('div', 'student-decision-error');
    box.setAttribute('role', 'alert');
    box.style.padding = '10px';
    box.style.borderRadius = '6px';
    box.style.border = '1px solid #d92d20';
    box.style.backgroundColor = '#fef3f2';
    box.style.color = '#912018';
    box.style.display = 'grid';
    box.style.gap = '6px';

    const title = createEl('p', 'student-decision-error-message', `요청 실패: ${message}`);
    title.style.margin = '0';
    title.style.fontWeight = '700';
    box.appendChild(title);

    const note = createEl(
      'p',
      'student-decision-error-note',
      '이 결과는 접근 거부(deny) 판정이 아니며, 허용되지 않음 상태입니다. 정상 접속으로 간주하지 마세요.',
    );
    note.style.margin = '0';
    note.style.fontSize = '0.9em';
    box.appendChild(note);

    if (fallbackAppId) {
      const appLine = createEl('p', 'student-decision-app', `요청 앱 ID: ${fallbackAppId}`);
      appLine.style.margin = '0';
      appLine.style.fontSize = '0.9em';
      box.appendChild(appLine);
    }

    root.appendChild(box);
    return root;
  }

  const data = safeInput.data && typeof safeInput.data === 'object' ? safeInput.data : null;
  const rawDecision = data?.decision;
  const key = typeof rawDecision === 'string' && Object.hasOwn(DECISION_META, rawDecision)
    ? rawDecision
    : 'unknown';
  const meta = DECISION_META[key];
  const resolvedAppId = typeof data?.appId === 'string' && data.appId.trim()
    ? data.appId.trim()
    : (fallbackAppId || '확인 불가');
  const reason = data
    ? (typeof data.reason === 'string' && data.reason.trim() ? data.reason.trim() : '사유 정보 없음')
    : '응답 데이터 형식을 확인할 수 없습니다.';
  const checkedAt = typeof data?.checkedAt === 'string' && data.checkedAt.trim()
    ? data.checkedAt.trim()
    : '확인 불가';

  root.setAttribute('data-decision', key);
  root.setAttribute('data-app-id', resolvedAppId);

  const box = createEl('div', `student-decision-card student-decision-${key}`);
  box.setAttribute('role', meta.role);
  box.style.padding = '10px';
  box.style.borderRadius = '6px';
  box.style.border = `1px ${meta.borderStyle} ${meta.border}`;
  box.style.backgroundColor = meta.bg;
  box.style.color = meta.color;
  box.style.display = 'grid';
  box.style.gap = '6px';

  const summary = createEl('div', 'student-decision-summary');
  summary.style.display = 'flex';
  summary.style.alignItems = 'center';
  summary.style.gap = '8px';
  summary.style.flexWrap = 'wrap';

  const badge = createEl('span', `student-decision-badge student-decision-badge-${key}`, meta.badge);
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '4px';
  badge.style.fontWeight = '700';
  badge.style.fontSize = '0.85em';
  badge.style.border = `1px ${meta.borderStyle} ${meta.border}`;
  summary.appendChild(badge);

  const verdict = createEl('strong', 'student-decision-verdict', meta.title);
  summary.appendChild(verdict);
  box.appendChild(summary);

  const note = createEl('p', 'student-decision-note', meta.note);
  note.style.margin = '0';
  note.style.fontSize = '0.9em';
  box.appendChild(note);
  root.appendChild(box);

  const dl = createEl('dl', 'student-decision-dl');
  dl.style.margin = '0';
  dl.style.display = 'grid';
  dl.style.gridTemplateColumns = 'auto 1fr';
  dl.style.gap = '6px 12px';

  createDecisionRow(dl, '앱 ID', resolvedAppId);
  createDecisionRow(dl, '판정 사유', reason);
  createDecisionRow(dl, '판정 시각', checkedAt);
  root.appendChild(dl);

  return root;
}

const EVENT_KIND_LABELS = Object.freeze({
  access: '접속 기록(access)',
  xdr: 'XDR 경보(xdr)',
});

const ACCESS_STATUS_LABELS = Object.freeze({
  allowed: '허용됨(allowed)',
  denied: '거부됨(denied)',
  unknown: '확인 불가(unknown)',
});

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function formatEventTime(rawAt) {
  if (typeof rawAt !== 'string' || !rawAt.trim()) return '시각 확인 불가';
  const original = rawAt.trim();
  const parsed = Date.parse(original);
  if (!Number.isFinite(parsed)) return original;
  try {
    const formatted = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(parsed));
    return `${formatted} KST (${original})`;
  } catch {
    return original;
  }
}

function formatEventAppId(rawAppId) {
  return typeof rawAppId === 'string' && rawAppId.trim()
    ? rawAppId.trim()
    : '앱 확인 불가(appId 없음)';
}

function formatEventKind(rawKind) {
  if (typeof rawKind === 'string' && Object.hasOwn(EVENT_KIND_LABELS, rawKind)) {
    return EVENT_KIND_LABELS[rawKind];
  }
  return '확인 불가(unknown)';
}

function createEventsModeBadge(rawMode) {
  const modeKey = typeof rawMode === 'string' && rawMode.trim() ? rawMode.trim() : 'unknown';
  const modeLabel = getModeLabel(rawMode);
  const badge = createEl('span', `student-mode-badge student-mode-${modeKey}`, `자료 상태: ${modeLabel}`);
  badge.setAttribute('data-mode-label', modeLabel);
  badge.style.fontSize = '0.85em';
  badge.style.fontWeight = '600';
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '4px';
  badge.style.border = '1px solid #98a2b3';
  if (modeKey === 'demo') {
    badge.style.color = '#1e3a8a';
    badge.style.backgroundColor = '#eff6ff';
    badge.style.borderColor = '#3b82f6';
  } else if (modeKey === 'disconnected') {
    badge.style.color = '#912018';
    badge.style.backgroundColor = '#fef3f2';
    badge.style.borderColor = '#d92d20';
  } else if (modeKey === 'unknown') {
    badge.style.color = '#5c3d00';
    badge.style.backgroundColor = '#fffaeb';
    badge.style.borderColor = '#d97706';
    badge.style.borderStyle = 'dashed';
  }
  return badge;
}

function createEventStateBadge(kind, rawValue) {
  const labelMap = kind === 'access'
    ? ACCESS_STATUS_LABELS
    : (kind === 'session' ? SESSION_STATUS_LABELS : DEVICE_STATUS_LABELS);
  const key = typeof rawValue === 'string' && Object.hasOwn(labelMap, rawValue) ? rawValue : 'unknown';
  const baseLabel = labelMap[key];
  const fullLabel = baseLabel.includes(`(${key})`) ? baseLabel : `${baseLabel}(${key})`;

  const wrap = createEl('span', `student-event-state student-event-state-${kind} student-event-state-${key}`);
  wrap.setAttribute(`data-state-${kind}`, key);
  wrap.style.display = 'inline-flex';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '6px';
  wrap.style.flexWrap = 'wrap';

  const isDanger = key === 'denied' || key === 'noncompliant' || key === 'revoked';
  const isWarning = key === 'expired';
  const isUnknown = key === 'unknown';

  if (isDanger || isWarning) {
    const alertTag = createEl('span', 'student-event-state-alert', '주의');
    alertTag.style.fontWeight = '700';
    alertTag.style.fontSize = '0.8em';
    alertTag.style.padding = '1px 6px';
    alertTag.style.borderRadius = '4px';
    alertTag.style.color = '#ffffff';
    alertTag.style.backgroundColor = isDanger ? '#b42318' : '#c2410c';
    wrap.appendChild(alertTag);
  }

  const badge = createEl('span', `student-event-badge student-event-badge-${key}`, fullLabel);
  badge.style.display = 'inline-block';
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '4px';
  badge.style.fontWeight = '600';
  badge.style.fontSize = '0.88em';
  badge.style.border = '1px solid';

  if (isDanger) {
    badge.style.color = '#912018';
    badge.style.backgroundColor = '#fef3f2';
    badge.style.borderColor = '#d92d20';
  } else if (isWarning) {
    badge.style.color = '#9a3412';
    badge.style.backgroundColor = '#fff7ed';
    badge.style.borderColor = '#ea580c';
  } else if (isUnknown) {
    badge.style.color = '#5c3d00';
    badge.style.backgroundColor = '#fffaeb';
    badge.style.borderColor = '#d97706';
    badge.style.borderStyle = 'dashed';
  } else {
    badge.style.color = '#065f46';
    badge.style.backgroundColor = '#ecfdf5';
    badge.style.borderColor = '#10b981';
  }

  wrap.appendChild(badge);
  return wrap;
}

function createEventsFilterControl(id, labelText, filterKey, options, onChange) {
  const wrap = createEl('div', 'student-events-filter-item');
  wrap.style.display = 'grid';
  wrap.style.gap = '4px';

  const label = createEl('label', 'student-events-filter-label', labelText);
  label.htmlFor = id;
  label.setAttribute('for', id);
  label.style.fontSize = '0.88em';
  label.style.fontWeight = '600';

  const select = createEl('select', 'student-events-filter-select');
  select.id = id;
  select.setAttribute('aria-label', labelText);
  select.setAttribute('data-filter', filterKey);
  select.style.padding = '6px 8px';
  select.style.border = '1px solid #98a2b3';
  select.style.borderRadius = '6px';
  select.style.minWidth = '140px';

  for (const opt of options) {
    const optionEl = createEl('option', '', opt.label);
    optionEl.value = opt.value;
    optionEl.setAttribute('value', opt.value);
    select.appendChild(optionEl);
  }
  select.value = 'all';
  select.addEventListener('change', () => onChange(select.value));

  wrap.appendChild(label);
  wrap.appendChild(select);
  return wrap;
}

function renderEventTextEntries(items, emptyText, listClassName) {
  if (!Array.isArray(items) || items.length === 0) {
    return createEl('p', 'student-events-detail-empty', emptyText);
  }
  const ul = createEl('ul', listClassName);
  ul.style.margin = '0';
  ul.style.paddingLeft = '18px';
  ul.style.display = 'grid';
  ul.style.gap = '4px';

  for (const item of items) {
    const id = typeof item?.id === 'string' && item.id.trim() ? item.id.trim() : '확인 불가';
    const text = typeof item?.text === 'string' && item.text.trim() ? item.text.trim() : '내용 없음';
    const li = createEl('li', 'student-events-detail-item');
    li.style.wordBreak = 'break-word';
    li.appendChild(createEl('strong', 'student-events-entry-id', `[${id}] `));
    li.appendChild(createEl('span', 'student-events-entry-text', text));
    ul.appendChild(li);
  }
  return ul;
}

function renderEventsView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const status = normalizeStatus(safeInput.status);
  const rawMode = typeof safeInput.mode === 'string' && safeInput.mode.trim() ? safeInput.mode.trim() : null;
  const modeKey = rawMode || 'unknown';

  const root = createEl('section', 'student-events-view');
  root.setAttribute('data-student-component', 'events');
  root.setAttribute('data-status', status);
  root.setAttribute('data-mode', modeKey);
  root.setAttribute('aria-label', '접속 기록 및 XDR 경보');
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '10px';

  const header = createEl('div', 'student-events-head');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.alignItems = 'center';
  header.style.gap = '8px';
  header.style.flexWrap = 'wrap';

  const heading = createEl('h4', 'student-events-title', '접속 기록 · XDR 경보');
  heading.style.margin = '0';
  header.appendChild(heading);
  header.appendChild(createEventsModeBadge(rawMode));
  root.appendChild(header);

  const scopeNote = createEl(
    'p',
    'student-events-scope',
    '관측 범위: 본인의 최근 40건(저장된 XDR 경보 포함). 전체 이력이나 실시간 전체 위협 탐지가 아닙니다.',
  );
  scopeNote.style.margin = '0';
  scopeNote.style.fontSize = '0.88em';
  scopeNote.style.color = '#475467';
  root.appendChild(scopeNote);

  if (status === 'loading') {
    root.setAttribute('data-events-state', 'loading');
    const p = createEl('p', 'student-events-loading', '기록을 불러오는 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    root.appendChild(p);
    return root;
  }

  if (status === 'error') {
    const isContractMismatch = safeInput.error?.code === 'CONTRACT_MISMATCH';
    const rawMsg = safeInput.error?.message;
    const message = typeof rawMsg === 'string' && rawMsg.trim()
      ? rawMsg.trim()
      : '오류 세부 정보를 확인할 수 없습니다.';

    root.setAttribute('data-events-state', isContractMismatch ? 'contract-mismatch' : 'error');

    const box = createEl('div', isContractMismatch ? 'student-events-mismatch' : 'student-events-error');
    box.setAttribute('role', 'alert');
    box.style.padding = '10px';
    box.style.borderRadius = '6px';
    box.style.display = 'grid';
    box.style.gap = '4px';

    if (isContractMismatch) {
      box.style.border = '1px dashed #d97706';
      box.style.backgroundColor = '#fffaeb';
      box.style.color = '#5c3d00';
      const title = createEl('p', 'student-events-error-message', `확인 불가: ${message}`);
      title.style.margin = '0';
      title.style.fontWeight = '700';
      box.appendChild(title);
      const note = createEl(
        'p',
        'student-events-error-note',
        '응답 형식을 확인할 수 없어 이전 기록 목록과 상세 정보는 표시하지 않습니다. 정상으로 간주하지 마세요.',
      );
      note.style.margin = '0';
      note.style.fontSize = '0.9em';
      box.appendChild(note);
    } else {
      box.style.border = '1px solid #d92d20';
      box.style.backgroundColor = '#fef3f2';
      box.style.color = '#912018';
      const title = createEl('p', 'student-events-error-message', `기록을 불러오지 못했습니다: ${message}`);
      title.style.margin = '0';
      title.style.fontWeight = '700';
      box.appendChild(title);
      const note = createEl(
        'p',
        'student-events-error-note',
        '빈 목록이 아니라 조회 실패입니다. 이전 기록 목록과 상세 정보는 표시하지 않습니다.',
      );
      note.style.margin = '0';
      note.style.fontSize = '0.9em';
      box.appendChild(note);
    }

    root.appendChild(box);
    return root;
  }

  if (status !== 'ok' || !Array.isArray(safeInput.data)) {
    root.setAttribute('data-events-state', 'unknown');
    const p = createEl(
      'p',
      'student-events-unknown',
      '확인 불가: 기록 목록 형식을 확인할 수 없습니다. 이전 기록 목록과 상세 정보는 표시하지 않습니다.',
    );
    p.setAttribute('role', 'alert');
    p.style.margin = '0';
    root.appendChild(p);
    return root;
  }

  if (safeInput.data.length === 0) {
    root.setAttribute('data-events-state', 'empty');
    const emptyBox = createEl('div', 'student-events-empty');
    emptyBox.setAttribute('role', 'status');
    emptyBox.style.padding = '10px';
    emptyBox.style.border = '1px solid #d0d5dd';
    emptyBox.style.borderRadius = '6px';
    emptyBox.style.backgroundColor = '#f9fafb';
    const emptyText = createEl('p', 'student-events-empty-text', '표시할 기록이 없습니다.');
    emptyText.style.margin = '0';
    emptyBox.appendChild(emptyText);
    root.appendChild(emptyBox);
    return root;
  }

  root.setAttribute('data-events-state', 'ok');

  const sortedEvents = safeInput.data
    .map((event, idx) => ({
      event: event && typeof event === 'object' ? event : {},
      idx,
      ts: typeof event?.at === 'string' ? Date.parse(event.at) : NaN,
    }))
    .sort((a, b) => {
      const aOk = Number.isFinite(a.ts);
      const bOk = Number.isFinite(b.ts);
      if (aOk && bOk && b.ts !== a.ts) return b.ts - a.ts;
      if (aOk !== bOk) return aOk ? -1 : 1;
      return a.idx - b.idx;
    })
    .map((entry) => entry.event);

  const kindSet = new Set(['access', 'xdr']);
  const appIdSet = new Set();
  const accessSet = new Set(['allowed', 'denied', 'unknown']);

  for (const event of sortedEvents) {
    if (typeof event.kind === 'string' && event.kind.trim()) {
      kindSet.add(event.kind.trim());
    }
    if (typeof event.appId === 'string' && event.appId.trim()) {
      appIdSet.add(event.appId.trim());
    }
    if (typeof event.state?.access === 'string' && event.state.access.trim()) {
      accessSet.add(event.state.access.trim());
    }
  }

  const kindOptions = [
    { value: 'all', label: '전체' },
    ...[...kindSet].map((value) => ({
      value,
      label: Object.hasOwn(EVENT_KIND_LABELS, value) ? EVENT_KIND_LABELS[value] : value,
    })),
  ];

  const appOptions = [
    { value: 'all', label: '전체' },
    ...[...appIdSet].sort((a, b) => a.localeCompare(b)).map((value) => ({ value, label: value })),
  ];

  const accessOptions = [
    { value: 'all', label: '전체' },
    ...[...accessSet].map((value) => ({
      value,
      label: Object.hasOwn(ACCESS_STATUS_LABELS, value) ? ACCESS_STATUS_LABELS[value] : value,
    })),
  ];

  const filters = { kind: 'all', appId: 'all', access: 'all' };
  let selectedEventId = null;
  let currentFiltered = sortedEvents;
  const rowButtons = new Map();

  const filterBar = createEl('div', 'student-events-filters');
  filterBar.setAttribute('aria-label', '보안 기록 필터');
  filterBar.style.display = 'flex';
  filterBar.style.flexWrap = 'wrap';
  filterBar.style.gap = '10px';
  filterBar.style.alignItems = 'end';

  const countText = createEl('p', 'student-events-count', '');
  countText.setAttribute('role', 'status');
  countText.style.margin = '0';
  countText.style.fontSize = '0.9em';
  countText.style.fontWeight = '600';

  const listWrap = createEl('div', 'student-events-list-wrap');
  const detailWrap = createEl('section', 'student-events-detail');
  detailWrap.setAttribute('aria-label', '선택한 기록 상세');
  detailWrap.setAttribute('aria-live', 'polite');
  detailWrap.style.padding = '12px';
  detailWrap.style.border = '1px solid #d0d5dd';
  detailWrap.style.borderRadius = '6px';
  detailWrap.style.backgroundColor = '#f9fafb';
  detailWrap.style.display = 'grid';
  detailWrap.style.gap = '8px';

  function syncButtonPressed() {
    for (const [id, btn] of rowButtons.entries()) {
      btn.setAttribute('aria-pressed', id === selectedEventId ? 'true' : 'false');
    }
  }

  function renderDetail() {
    clearChildren(detailWrap);
    const selected = selectedEventId === null
      ? null
      : currentFiltered.find((item) => {
        const itemId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : '확인 불가';
        return itemId === selectedEventId;
      });

    if (!selected) {
      selectedEventId = null;
      detailWrap.removeAttribute('data-student-event-detail');
      const placeholder = createEl(
        'p',
        'student-events-detail-placeholder',
        '각 기록의 상세 버튼을 눌러 근거·규칙·접속/세션/기기 상태를 확인하세요.',
      );
      placeholder.style.margin = '0';
      detailWrap.appendChild(placeholder);
      syncButtonPressed();
      return;
    }

    const eventId = typeof selected.id === 'string' && selected.id.trim() ? selected.id.trim() : '확인 불가';
    detailWrap.setAttribute('data-student-event-detail', eventId);

    const detailHeading = createEl('h5', 'student-events-detail-title', `기록 상세: ${eventId}`);
    detailHeading.style.margin = '0';
    detailWrap.appendChild(detailHeading);

    const metaList = createEl('dl', 'student-events-detail-meta');
    metaList.style.margin = '0';
    metaList.style.display = 'grid';
    metaList.style.gridTemplateColumns = 'auto 1fr';
    metaList.style.gap = '6px 12px';

    createDecisionRow(metaList, '사건 ID', eventId);
    createDecisionRow(metaList, '종류', formatEventKind(selected.kind));
    createDecisionRow(metaList, '시각', formatEventTime(selected.at));
    createDecisionRow(metaList, '업무 앱', formatEventAppId(selected.appId));
    createDecisionRow(metaList, '요약', typeof selected.summary === 'string' && selected.summary.trim() ? selected.summary : '요약 없음');
    detailWrap.appendChild(metaList);

    const stateHeading = createEl('h6', 'student-events-sub-title', '기록 당시 상태(세 항목 분리 표시)');
    stateHeading.style.margin = '4px 0 0 0';
    detailWrap.appendChild(stateHeading);

    const stateDl = createEl('dl', 'student-events-state-dl');
    stateDl.style.margin = '0';
    stateDl.style.display = 'grid';
    stateDl.style.gridTemplateColumns = 'auto 1fr';
    stateDl.style.gap = '6px 12px';
    stateDl.style.alignItems = 'center';

    const stateObj = selected.state && typeof selected.state === 'object' ? selected.state : {};
    const stateEntries = [
      { label: '접속 상태(access)', kind: 'access', value: stateObj.access },
      { label: '세션 상태(session)', kind: 'session', value: stateObj.session },
      { label: '기기 상태(device)', kind: 'device', value: stateObj.device },
    ];
    for (const entry of stateEntries) {
      const dt = createEl('dt', 'student-events-state-dt', entry.label);
      dt.style.fontWeight = '600';
      const dd = createEl('dd', 'student-events-state-dd');
      dd.style.margin = '0';
      dd.appendChild(createEventStateBadge(entry.kind, entry.value));
      stateDl.appendChild(dt);
      stateDl.appendChild(dd);
    }
    detailWrap.appendChild(stateDl);

    const evidenceHeading = createEl('h6', 'student-events-sub-title', '근거(evidence)');
    evidenceHeading.style.margin = '4px 0 0 0';
    detailWrap.appendChild(evidenceHeading);
    detailWrap.appendChild(renderEventTextEntries(selected.evidence, '표시할 근거가 없습니다.', 'student-events-evidence-list'));

    const rulesHeading = createEl('h6', 'student-events-sub-title', '적용 규칙(rules)');
    rulesHeading.style.margin = '4px 0 0 0';
    detailWrap.appendChild(rulesHeading);
    detailWrap.appendChild(renderEventTextEntries(selected.rules, '표시할 규칙이 없습니다.', 'student-events-rules-list'));

    const unsupportedActions = Array.isArray(selected.supportedActions)
      ? selected.supportedActions.filter((act) => typeof act === 'string' && act.trim())
      : [];
    if (unsupportedActions.length > 0) {
      const actHeading = createEl('h6', 'student-events-sub-title', '미지원 조치 안내');
      actHeading.style.margin = '4px 0 0 0';
      detailWrap.appendChild(actHeading);

      const actNote = createEl(
        'p',
        'student-events-unsupported-note',
        '조치 실행 연결은 준비 중입니다. 아래 버튼은 비활성 상태이며 어떤 요청도 보내지 않습니다.',
      );
      actNote.style.margin = '0';
      actNote.style.fontSize = '0.88em';
      detailWrap.appendChild(actNote);

      const actBar = createEl('div', 'student-events-unsupported-actions');
      actBar.style.display = 'flex';
      actBar.style.flexWrap = 'wrap';
      actBar.style.gap = '6px';
      for (const act of unsupportedActions) {
        const cleanAct = act.trim();
        const btn = createEl('button', 'student-events-unsupported-btn', `${cleanAct} 미지원`);
        btn.type = 'button';
        btn.disabled = true;
        btn.setAttribute('disabled', '');
        btn.setAttribute('aria-label', `${cleanAct} 미지원`);
        btn.style.padding = '4px 10px';
        btn.style.borderRadius = '6px';
        btn.style.border = '1px solid #98a2b3';
        btn.style.cursor = 'not-allowed';
        actBar.appendChild(btn);
      }
      detailWrap.appendChild(actBar);
    }

    syncButtonPressed();
  }

  function applyFiltersAndRenderList() {
    currentFiltered = sortedEvents.filter((event) => {
      const rowKind = typeof event.kind === 'string' && event.kind.trim() ? event.kind.trim() : 'unknown';
      if (filters.kind !== 'all' && rowKind !== filters.kind) return false;

      const rowAppId = typeof event.appId === 'string' && event.appId.trim() ? event.appId.trim() : '';
      if (filters.appId !== 'all' && rowAppId !== filters.appId) return false;

      const rowAccess = typeof event.state?.access === 'string' && event.state.access.trim()
        ? event.state.access.trim()
        : 'unknown';
      if (filters.access !== 'all' && rowAccess !== filters.access) return false;

      return true;
    });

    countText.textContent = `표시 ${currentFiltered.length}건 / 전체 ${sortedEvents.length}건`;
    clearChildren(listWrap);
    rowButtons.clear();

    if (currentFiltered.length === 0) {
      const noMatch = createEl('p', 'student-events-no-match', '선택한 필터 조건에 맞는 기록이 없습니다.');
      noMatch.setAttribute('role', 'status');
      noMatch.style.margin = '0';
      listWrap.appendChild(noMatch);
      renderDetail();
      return;
    }

    const ul = createEl('ul', 'student-events-list');
    ul.style.listStyle = 'none';
    ul.style.margin = '0';
    ul.style.padding = '0';
    ul.style.display = 'grid';
    ul.style.gap = '8px';

    for (const event of currentFiltered) {
      const eventId = typeof event.id === 'string' && event.id.trim() ? event.id.trim() : '확인 불가';
      const li = createEl('li', 'student-events-row');
      li.setAttribute('data-student-event-id', eventId);
      li.style.padding = '10px';
      li.style.border = '1px solid #d0d5dd';
      li.style.borderRadius = '6px';
      li.style.display = 'grid';
      li.style.gap = '6px';

      const top = createEl('div', 'student-events-row-top');
      top.style.display = 'flex';
      top.style.justifyContent = 'space-between';
      top.style.alignItems = 'center';
      top.style.gap = '8px';
      top.style.flexWrap = 'wrap';

      const metaGroup = createEl('div', 'student-events-row-meta');
      metaGroup.style.display = 'flex';
      metaGroup.style.alignItems = 'center';
      metaGroup.style.gap = '8px';
      metaGroup.style.flexWrap = 'wrap';

      metaGroup.appendChild(createEl('strong', 'student-events-row-id', `ID: ${eventId}`));
      metaGroup.appendChild(createEl('span', 'student-events-row-kind', formatEventKind(event.kind)));

      const timeEl = createEl('time', 'student-events-row-time', formatEventTime(event.at));
      if (typeof event.at === 'string' && event.at.trim()) {
        timeEl.setAttribute('datetime', event.at.trim());
      }
      metaGroup.appendChild(timeEl);

      metaGroup.appendChild(createEl('span', 'student-events-row-app', `앱: ${formatEventAppId(event.appId)}`));

      const detailBtn = createEl('button', 'student-events-detail-btn', `${eventId} 상세`);
      detailBtn.type = 'button';
      detailBtn.setAttribute('aria-label', `${eventId} 상세`);
      detailBtn.setAttribute('aria-pressed', eventId === selectedEventId ? 'true' : 'false');
      detailBtn.style.padding = '4px 10px';
      detailBtn.style.borderRadius = '6px';
      detailBtn.style.border = '1px solid #667085';
      detailBtn.style.cursor = 'pointer';
      detailBtn.addEventListener('click', () => {
        selectedEventId = eventId;
        renderDetail();
      });
      rowButtons.set(eventId, detailBtn);

      top.appendChild(metaGroup);
      top.appendChild(detailBtn);
      li.appendChild(top);

      const summary = createEl(
        'p',
        'student-events-row-summary',
        typeof event.summary === 'string' && event.summary.trim() ? event.summary : '요약 없음',
      );
      summary.style.margin = '0';
      summary.style.wordBreak = 'break-word';
      li.appendChild(summary);

      ul.appendChild(li);
    }

    listWrap.appendChild(ul);
    renderDetail();
  }

  filterBar.appendChild(createEventsFilterControl('student-events-filter-kind', '기록 종류', 'kind', kindOptions, (val) => {
    filters.kind = val;
    applyFiltersAndRenderList();
  }));
  filterBar.appendChild(createEventsFilterControl('student-events-filter-app', '업무 앱', 'appId', appOptions, (val) => {
    filters.appId = val;
    applyFiltersAndRenderList();
  }));
  filterBar.appendChild(createEventsFilterControl('student-events-filter-access', '접속 상태', 'access', accessOptions, (val) => {
    filters.access = val;
    applyFiltersAndRenderList();
  }));

  root.appendChild(filterBar);
  root.appendChild(countText);
  root.appendChild(listWrap);
  root.appendChild(detailWrap);

  applyFiltersAndRenderList();
  return root;
}

function formatStatusErrorMessage(error) {
  const code = typeof error?.code === 'string' && error.code.trim() ? error.code.trim() : '';
  const rawMsg = typeof error?.message === 'string' && error.message.trim() ? error.message.trim() : '';
  const isTimeout = code === 'TIMEOUT' || /timeout|시간\s*초과/i.test(rawMsg);
  const base = rawMsg || '오류 세부 정보를 확인할 수 없습니다.';
  const msg = isTimeout && !/시간\s*초과/.test(base) ? `시간 초과: ${base}` : base;
  return code ? `[${code}] ${msg}` : msg;
}

function extractSafeDiagnostics(data) {
  const d = data && typeof data === 'object' ? data : {};
  const engine = d.engine && typeof d.engine === 'object' ? d.engine : {};
  return {
    requestId: typeof d.requestId === 'string' && d.requestId.trim() ? d.requestId.trim() : '확인 불가',
    component: typeof d.component === 'string' && d.component.trim() ? d.component.trim() : '확인 불가',
    version: typeof d.version === 'string' && d.version.trim() ? d.version.trim() : '확인 불가',
    checkedAt: typeof d.checkedAt === 'string' && d.checkedAt.trim() ? d.checkedAt.trim() : '확인 불가',
    engine: {
      mode: typeof engine.mode === 'string' && engine.mode.trim() ? engine.mode.trim() : '확인 불가',
      code: typeof engine.code === 'string' && engine.code.trim() ? engine.code.trim() : '확인 불가',
    },
  };
}

function createStatusSectionCard(titleText, testKey) {
  const section = createEl('section', `student-status-card student-status-${testKey}`);
  section.setAttribute('data-status-section', testKey);
  section.style.padding = '10px';
  section.style.border = '1px solid #d0d5dd';
  section.style.borderRadius = '6px';
  section.style.display = 'grid';
  section.style.gap = '6px';

  const h = createEl('h5', 'student-status-section-title', titleText);
  h.style.margin = '0';
  section.appendChild(h);
  return section;
}

function appendStatusErrorBox(section, resourceLabel, error) {
  const box = createEl('div', 'student-status-error');
  box.setAttribute('role', 'alert');
  box.style.padding = '8px 10px';
  box.style.border = '1px solid #d92d20';
  box.style.borderRadius = '6px';
  box.style.backgroundColor = '#fef3f2';
  box.style.color = '#912018';
  box.style.display = 'grid';
  box.style.gap = '4px';

  const msg = createEl(
    'p',
    'student-status-error-message',
    `${resourceLabel}을(를) 불러오지 못했습니다: ${formatStatusErrorMessage(error)}`,
  );
  msg.style.margin = '0';
  msg.style.fontWeight = '700';
  box.appendChild(msg);

  const retry = createEl(
    'p',
    'student-status-retry-note',
    '자동으로 다시 요청하지 않습니다. 다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요.',
  );
  retry.style.margin = '0';
  retry.style.fontSize = '0.88em';
  box.appendChild(retry);

  section.appendChild(box);
}

function renderStatusView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const rawMode = typeof safeInput.mode === 'string' && safeInput.mode.trim() ? safeInput.mode.trim() : null;
  const modeKey = rawMode || 'unknown';

  const root = createEl('section', 'student-status-view');
  root.setAttribute('data-student-component', 'status');
  root.setAttribute('data-mode', modeKey);
  root.setAttribute('aria-label', '기기·세션·알림·진단 상태');
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '10px';

  const header = createEl('div', 'student-status-head');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.alignItems = 'center';
  header.style.gap = '8px';
  header.style.flexWrap = 'wrap';

  const heading = createEl('h4', 'student-status-title', '알림 · 상태 · 진단 정보');
  heading.style.margin = '0';
  header.appendChild(heading);
  header.appendChild(createEventsModeBadge(rawMode));
  root.appendChild(header);

  const notifSection = createStatusSectionCard('알림 (notifications)', 'notifications');
  const notifications = Array.isArray(safeInput.notifications) ? safeInput.notifications : [];
  if (notifications.length === 0) {
    notifSection.setAttribute('data-status', 'empty');
    const empty = createEl('p', 'student-status-empty', '주의할 알림이 없습니다. (알림 없음)');
    empty.setAttribute('role', 'status');
    empty.style.margin = '0';
    notifSection.appendChild(empty);
  } else {
    notifSection.setAttribute('data-status', 'ok');
    const ul = createEl('ul', 'student-notifications-list');
    ul.style.margin = '0';
    ul.style.paddingLeft = '18px';
    ul.style.display = 'grid';
    ul.style.gap = '4px';
    for (const item of notifications) {
      const resource = typeof item?.resource === 'string' && item.resource.trim() ? item.resource.trim() : 'unknown';
      const code = typeof item?.code === 'string' && item.code.trim() ? item.code.trim() : 'UNVERIFIED';
      const message = typeof item?.message === 'string' && item.message.trim() ? item.message.trim() : '메시지 없음';
      const li = createEl('li', 'student-notification-item', `[${resource}] (${code}) ${message}`);
      li.style.wordBreak = 'break-word';
      ul.appendChild(li);
    }
    notifSection.appendChild(ul);
  }
  root.appendChild(notifSection);

  const devicesRes = safeInput.devices && typeof safeInput.devices === 'object' ? safeInput.devices : { status: 'loading' };
  const devicesStatus = normalizeStatus(devicesRes.status);
  const devSection = createStatusSectionCard('등록 기기 (devices)', 'devices');
  devSection.setAttribute('data-status', devicesStatus);
  const devScope = createEl('p', 'student-status-scope', '관측 범위: 본인 명의로 등록되고 회수되지 않은 기기 최대 100개');
  devScope.style.margin = '0';
  devScope.style.fontSize = '0.85em';
  devScope.style.color = '#475467';
  devSection.appendChild(devScope);

  if (devicesStatus === 'loading') {
    const p = createEl('p', 'student-status-loading', '기기 정보를 불러오는 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    devSection.appendChild(p);
  } else if (devicesStatus === 'error') {
    appendStatusErrorBox(devSection, '등록 기기 목록', devicesRes.error);
  } else if (devicesStatus === 'ok' && Array.isArray(devicesRes.data)) {
    if (devicesRes.data.length === 0) {
      const p = createEl('p', 'student-status-empty', '등록된 기기가 없습니다.');
      p.setAttribute('role', 'status');
      p.style.margin = '0';
      devSection.appendChild(p);
    } else {
      const ul = createEl('ul', 'student-devices-list');
      ul.style.margin = '0';
      ul.style.paddingLeft = '18px';
      ul.style.display = 'grid';
      ul.style.gap = '4px';
      for (const dev of devicesRes.data) {
        const label = typeof dev?.label === 'string' && dev.label.trim() ? dev.label.trim() : (typeof dev?.id === 'string' ? dev.id : '확인 불가');
        const rawSt = typeof dev?.status === 'string' && Object.hasOwn(DEVICE_STATUS_LABELS, dev.status) ? dev.status : 'unknown';
        const stLabel = DEVICE_STATUS_LABELS[rawSt];
        const li = createEl('li', 'student-device-item', `${label} — ${stLabel}(${rawSt})`);
        ul.appendChild(li);
      }
      devSection.appendChild(ul);
    }
  } else {
    const p = createEl('p', 'student-status-unknown', '확인 불가: 기기 정보 형식을 확인할 수 없습니다.');
    p.setAttribute('role', 'alert');
    p.style.margin = '0';
    devSection.appendChild(p);
  }
  root.appendChild(devSection);

  const sessionsRes = safeInput.sessions && typeof safeInput.sessions === 'object' ? safeInput.sessions : { status: 'loading' };
  const sessionsStatus = normalizeStatus(sessionsRes.status);
  const sesSection = createStatusSectionCard('현재 세션 (sessions)', 'sessions');
  sesSection.setAttribute('data-status', sessionsStatus);
  const sesScope = createEl('p', 'student-status-scope', '관측 범위: 현재 검증된 연결 한 개만 대상입니다. 과거 세션 전체 목록이 아닙니다.');
  sesScope.style.margin = '0';
  sesScope.style.fontSize = '0.85em';
  sesScope.style.color = '#475467';
  sesSection.appendChild(sesScope);

  if (sessionsStatus === 'loading') {
    const p = createEl('p', 'student-status-loading', '세션 정보를 불러오는 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    sesSection.appendChild(p);
  } else if (sessionsStatus === 'error') {
    appendStatusErrorBox(sesSection, '현재 세션 정보', sessionsRes.error);
  } else if (sessionsStatus === 'ok' && Array.isArray(sessionsRes.data)) {
    if (sessionsRes.data.length === 0) {
      const p = createEl('p', 'student-status-empty', '현재 검증된 연결이 없습니다.');
      p.setAttribute('role', 'status');
      p.style.margin = '0';
      sesSection.appendChild(p);
    } else {
      const ul = createEl('ul', 'student-sessions-list');
      ul.style.margin = '0';
      ul.style.paddingLeft = '18px';
      ul.style.display = 'grid';
      ul.style.gap = '4px';
      for (const ses of sessionsRes.data) {
        const id = typeof ses?.id === 'string' && ses.id.trim() ? ses.id.trim() : '확인 불가';
        const rawSt = typeof ses?.status === 'string' && Object.hasOwn(SESSION_STATUS_LABELS, ses.status) ? ses.status : 'unknown';
        const stLabel = SESSION_STATUS_LABELS[rawSt];
        const li = createEl('li', 'student-session-item', `${id} — ${stLabel}(${rawSt})`);
        ul.appendChild(li);
      }
      sesSection.appendChild(ul);
    }
  } else {
    const p = createEl('p', 'student-status-unknown', '확인 불가: 세션 정보 형식을 확인할 수 없습니다.');
    p.setAttribute('role', 'alert');
    p.style.margin = '0';
    sesSection.appendChild(p);
  }
  root.appendChild(sesSection);

  const diagRes = safeInput.diagnostics && typeof safeInput.diagnostics === 'object' ? safeInput.diagnostics : { status: 'idle' };
  const diagStatus = normalizeStatus(diagRes.status);
  const diagSection = createStatusSectionCard('진단 정보 (diagnostics)', 'diagnostics');
  diagSection.setAttribute('data-status', diagStatus);

  let copyPayloadObj = {
    status: diagStatus,
    requestId: '확인 불가',
    component: '확인 불가',
    version: '확인 불가',
    checkedAt: '확인 불가',
    engine: { mode: '확인 불가', code: '확인 불가' },
  };

  if (diagStatus === 'loading') {
    const p = createEl('p', 'student-status-loading', '진단 정보를 불러오는 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    diagSection.appendChild(p);
  } else if (diagStatus === 'error') {
    appendStatusErrorBox(diagSection, '진단 정보', diagRes.error);
  } else if (diagStatus === 'ok' && diagRes.data && typeof diagRes.data === 'object') {
    const safeDiag = extractSafeDiagnostics(diagRes.data);
    copyPayloadObj = safeDiag;
    const dl = createEl('dl', 'student-diagnostics-dl');
    dl.style.margin = '0';
    dl.style.display = 'grid';
    dl.style.gridTemplateColumns = 'auto 1fr';
    dl.style.gap = '6px 12px';

    createDecisionRow(dl, 'requestId', safeDiag.requestId);
    createDecisionRow(dl, 'component', safeDiag.component);
    createDecisionRow(dl, 'version', safeDiag.version);
    createDecisionRow(dl, 'checkedAt', safeDiag.checkedAt);
    createDecisionRow(dl, 'engine.mode', safeDiag.engine.mode);
    createDecisionRow(dl, 'engine.code', safeDiag.engine.code);
    diagSection.appendChild(dl);
  } else {
    const p = createEl('p', 'student-status-idle', '표시할 진단 정보가 아직 없습니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    diagSection.appendChild(p);
  }

  const copyBar = createEl('div', 'student-diagnostics-copy-bar');
  copyBar.style.display = 'flex';
  copyBar.style.alignItems = 'center';
  copyBar.style.gap = '8px';
  copyBar.style.flexWrap = 'wrap';
  copyBar.style.marginTop = '4px';

  const copyBtn = createEl('button', 'student-copy-diagnostics-btn', '도움정보 복사');
  copyBtn.type = 'button';
  copyBtn.setAttribute('aria-label', '도움정보 복사');
  copyBtn.style.padding = '6px 12px';
  copyBtn.style.borderRadius = '6px';
  copyBtn.style.border = '1px solid #667085';
  copyBtn.style.cursor = 'pointer';

  const copyStatus = createEl('span', 'student-copy-diagnostics-status', '도움 요청용 안전 정보(비밀번호·토큰·API 키 제외)만 사용자가 누를 때 복사합니다.');
  copyStatus.setAttribute('role', 'status');
  copyStatus.style.fontSize = '0.85em';
  copyStatus.style.color = '#475467';

  copyBtn.addEventListener('click', () => {
    const text = JSON.stringify(copyPayloadObj, null, 2);
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => { copyStatus.textContent = '도움정보가 복사되었습니다. (비밀번호·토큰·API 키 미포함)'; },
        () => { copyStatus.textContent = '복사에 실패했습니다. 브라우저 클립보드 권한을 확인하세요.'; },
      );
    } else {
      copyStatus.textContent = '이 환경에서는 클립보드 복사를 사용할 수 없습니다.';
    }
  });

  copyBar.appendChild(copyBtn);
  copyBar.appendChild(copyStatus);
  diagSection.appendChild(copyBar);
  root.appendChild(diagSection);

  return root;
}

function classifyAiErrorGuide(code) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (normalized.includes('PROVISION') || normalized.includes('PENDING') || normalized.includes('UNVERIFIED') || normalized.includes('UNKNOWN')) {
    return {
      category: '권한 준비 중·확인 불가',
      guidance: '학생 잘못이 아닙니다. 담당자에게 계정 연결과 수업용 AI 앱 권한 발급·반영 상태를 확인하세요.',
    };
  }
  if (normalized.includes('AUTH') || normalized.includes('UNAUTHENTICATED') || normalized.includes('TOKEN') || normalized.includes('LOGIN')) {
    return {
      category: '인증 실패',
      guidance: '계정 연결을 다시 확인한 뒤 담당자에게 인증 상태를 확인하세요.',
    };
  }
  if (normalized.includes('FORBIDDEN') || normalized.includes('DENIED') || normalized.includes('PERMISSION') || normalized.includes('SCOPE') || normalized.includes('ACCESS')) {
    return {
      category: '접근 제한',
      guidance: '현재 계정의 앱 권한 범위를 확인하고 담당자에게 문의하세요.',
    };
  }
  if (normalized.includes('QUOTA') || normalized.includes('LIMIT') || normalized.includes('BUDGET') || normalized.includes('USAGE')) {
    return {
      category: '사용량·한도 초과',
      guidance: '반 사용량 또는 이용 한도에 도달했습니다. 담당자에게 확인하세요.',
    };
  }
  if (normalized.includes('WINDOW') || normalized.includes('HOURS') || normalized.includes('SCHEDULE') || normalized.includes('TIME_WINDOW')) {
    return {
      category: '이용 시간 외',
      guidance: '허용된 이용 시간인지 확인한 뒤 다시 시도하세요.',
    };
  }
  if (normalized.includes('CANCEL') || normalized.includes('ABORT')) {
    return {
      category: '취소됨',
      guidance: '점검이 취소되었습니다. 이전 결과는 현재 결과가 아니며, 필요하면 직접 다시 점검하세요.',
    };
  }
  if (normalized.includes('MODEL') || normalized.includes('NOT_FOUND')) {
    return {
      category: '사용 가능한 모델 없음',
      guidance: '담당자에게 수업용 AI 모델 허용 설정을 확인하세요.',
    };
  }
  if (normalized.includes('RATE') || normalized.includes('429') || normalized.includes('TIMEOUT') || normalized.includes('NETWORK') || normalized.includes('FETCH')) {
    return {
      category: '요청 제한·시간 초과·네트워크',
      guidance: '잠시 뒤 다시 점검 버튼을 직접 눌러 확인하세요.',
    };
  }
  return {
    category: '점검 오류·확인 불가',
    guidance: '연결 상태를 확인한 뒤 담당자에게 문의하거나 잠시 후 직접 다시 점검하세요.',
  };
}

function sanitizeSafeErrorText(raw, fallback) {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  if (/bearer\s+[a-z0-9._-]+|sk-[a-z0-9_-]+|api[_-]?key|secret|password/i.test(trimmed)) {
    return fallback;
  }
  return trimmed.slice(0, 240);
}

function renderAiConnectionView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const rawStatus = safeInput.status;
  const status = rawStatus === 'idle' || rawStatus === 'loading' || rawStatus === 'ok' || rawStatus === 'error'
    ? rawStatus
    : 'idle';
  const rawMode = typeof safeInput.mode === 'string' && safeInput.mode.trim() ? safeInput.mode.trim() : null;
  const modeKey = rawMode || 'unknown';
  const checkedAt = typeof safeInput.checkedAt === 'string' && safeInput.checkedAt.trim()
    ? safeInput.checkedAt.trim()
    : (typeof safeInput.data?.meta?.checkedAt === 'string' && safeInput.data.meta.checkedAt.trim()
      ? safeInput.data.meta.checkedAt.trim()
      : '확인 불가');

  const root = createEl('section', 'student-ai-connection-view');
  root.setAttribute('data-student-component', 'aiConnection');
  root.setAttribute('data-status', status);
  root.setAttribute('data-mode', modeKey);
  root.setAttribute('aria-label', 'AI 연결 점검 상태');
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '8px';

  const head = createEl('div', 'student-ai-head');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.gap = '8px';
  head.style.flexWrap = 'wrap';
  head.appendChild(createEl('h4', 'student-ai-title', 'AI 연결 점검 상태'));
  head.appendChild(createEventsModeBadge(rawMode));
  root.appendChild(head);

  const manualNote = createEl(
    'p',
    'student-ai-manual-note',
    '자동으로 다시 점검하지 않습니다. 재점검은 화면의 점검 버튼을 직접 누르세요.',
  );
  manualNote.style.margin = '0';
  manualNote.style.fontSize = '0.85em';
  manualNote.style.color = '#475467';
  root.appendChild(manualNote);

  if (status === 'idle') {
    root.setAttribute('data-ai-state', 'idle');
    const p = createEl('p', 'student-ai-idle', 'AI 연결 점검 전입니다. 이전 점검 결과는 표시하지 않습니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    root.appendChild(p);
    return root;
  }

  if (status === 'loading') {
    root.setAttribute('data-ai-state', 'loading');
    const p = createEl('p', 'student-ai-loading', 'AI 연결 점검 중입니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    p.style.fontWeight = '600';
    root.appendChild(p);
    return root;
  }

  if (status === 'error') {
    root.setAttribute('data-ai-state', 'error');
    const code = sanitizeSafeErrorText(safeInput.error?.code, 'UNVERIFIED');
    const message = sanitizeSafeErrorText(safeInput.error?.message, '오류 세부 정보를 확인할 수 없습니다.');
    const guide = classifyAiErrorGuide(code);

    const box = createEl('div', 'student-ai-error');
    box.setAttribute('role', 'alert');
    box.style.padding = '10px';
    box.style.borderRadius = '6px';
    box.style.border = '1px solid #d92d20';
    box.style.backgroundColor = '#fef3f2';
    box.style.color = '#912018';
    box.style.display = 'grid';
    box.style.gap = '4px';

    box.appendChild(createEl('strong', 'student-ai-error-category', `구분: ${guide.category}`));
    box.appendChild(createEl('p', 'student-ai-error-code', `오류 코드: ${code}`));
    box.appendChild(createEl('p', 'student-ai-error-message', `안내: ${message}`));
    box.appendChild(createEl('p', 'student-ai-error-guidance', guide.guidance));
    root.appendChild(box);
    return root;
  }

  const data = safeInput.data && typeof safeInput.data === 'object' ? safeInput.data : {};
  const auth = data.audienceAuthorization === 'verified' ? 'verified' : 'test';
  const authLabel = auth === 'verified'
    ? '앱 권한 확인 후 점검(verified)'
    : '시험 연결 점검(test)';
  const modelCount = Number.isInteger(data.modelCount) && data.modelCount >= 0
    ? String(data.modelCount)
    : '확인 불가';
  const transportText = data.transportChecked === true ? '확인됨(true)' : '확인 불가';

  root.setAttribute('data-ai-state', 'ok');
  root.setAttribute('data-audience-auth', auth);

  const box = createEl('div', 'student-ai-ok');
  box.setAttribute('role', 'status');
  box.style.padding = '10px';
  box.style.borderRadius = '6px';
  box.style.border = '1px solid #10b981';
  box.style.backgroundColor = '#ecfdf5';
  box.style.color = '#065f46';
  box.style.display = 'grid';
  box.style.gap = '4px';

  box.appendChild(createEl('strong', 'student-ai-auth-label', authLabel));
  box.appendChild(createEl(
    'p',
    'student-ai-explanation-boundary',
    '연결만 점검했습니다. 사건 설명은 아직 실행하지 않았습니다. 보안 기록에서 별도로 요청하고 확인하세요.',
  ));
  root.appendChild(box);

  const dl = createEl('dl', 'student-ai-dl');
  dl.style.margin = '0';
  dl.style.display = 'grid';
  dl.style.gridTemplateColumns = 'auto 1fr';
  dl.style.gap = '6px 12px';
  createDecisionRow(dl, '전송 점검', transportText);
  createDecisionRow(dl, '권한 구분', authLabel);
  createDecisionRow(dl, '모델 수', modelCount);
  createDecisionRow(dl, '점검 시각', checkedAt);
  root.appendChild(dl);

  return root;
}

function formatStateUnknownList(stateObj) {
  const st = stateObj && typeof stateObj === 'object' ? stateObj : {};
  const entries = [
    ['접속', st.access],
    ['세션', st.session],
    ['기기', st.device],
  ];
  const unknowns = [];
  for (const [label, val] of entries) {
    if (val === 'unknown' || val === undefined || val === null || String(val).trim() === '') {
      unknowns.push(`${label}: 확인 불가(unknown)`);
    }
  }
  return unknowns;
}

function renderExplanationErrorBox(code, message, detailReason, keepAttributeEventId) {
  const root = createEl('section', 'student-explanation-view');
  root.setAttribute('data-student-component', 'explanation');
  root.setAttribute('data-status', 'error');
  root.setAttribute('aria-label', 'AI 사건 설명 오류');
  root.style.padding = '12px';
  root.style.border = '1px solid #d92d20';
  root.style.borderRadius = '8px';
  root.style.backgroundColor = '#fef3f2';
  root.style.color = '#912018';
  root.style.display = 'grid';
  root.style.gap = '6px';

  if (keepAttributeEventId) {
    root.removeAttribute('data-student-explanation-event');
  }

  root.appendChild(createEl('strong', 'student-explanation-error-title', `AI 설명 실패: [${code}] ${message}`));
  if (detailReason) {
    root.appendChild(createEl('p', 'student-explanation-error-reason', detailReason));
  }
  root.appendChild(createEl('p', 'student-explanation-keep-note', '기록은 그대로 유지됩니다.'));
  return root;
}

function renderExplanationView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const eventObj = safeInput.event && typeof safeInput.event === 'object' ? safeInput.event : null;
  const eventId = typeof eventObj?.id === 'string' && eventObj.id.trim() ? eventObj.id.trim() : null;
  const res = safeInput.explanation && typeof safeInput.explanation === 'object'
    ? safeInput.explanation
    : { status: 'idle' };
  const rawStatus = typeof res.status === 'string' ? res.status : 'idle';
  const checkedAt = typeof safeInput.checkedAt === 'string' && safeInput.checkedAt.trim()
    ? safeInput.checkedAt.trim()
    : (typeof res.meta?.checkedAt === 'string' && res.meta.checkedAt.trim() ? res.meta.checkedAt.trim() : '확인 불가');

  if (rawStatus === 'error') {
    const code = sanitizeSafeErrorText(res.error?.code, 'UNVERIFIED');
    const message = sanitizeSafeErrorText(res.error?.message, '오류 세부 정보를 확인할 수 없습니다.');
    return renderExplanationErrorBox(code, message, '설명 요청에 실패했습니다.', true);
  }

  if (!eventObj || !eventId) {
    const root = createEl('section', 'student-explanation-view');
    root.setAttribute('data-student-component', 'explanation');
    root.setAttribute('data-status', 'no-event');
    root.setAttribute('aria-label', 'AI 사건 설명 대상 없음');
    root.style.padding = '12px';
    root.style.border = '1px solid #d0d5dd';
    root.style.borderRadius = '8px';
    root.appendChild(createEl('p', 'student-explanation-select-prompt', '보안 기록에서 기록을 먼저 고르세요.'));
    return root;
  }

  const status = normalizeStatus(rawStatus);
  if (status === 'idle' || status === 'loading') {
    const root = createEl('section', 'student-explanation-view');
    root.setAttribute('data-student-component', 'explanation');
    root.setAttribute('data-status', status);
    root.setAttribute('aria-label', 'AI 사건 설명');
    root.style.padding = '12px';
    root.style.border = '1px solid #d0d5dd';
    root.style.borderRadius = '8px';
    root.appendChild(createEl(
      'p',
      status === 'idle' ? 'student-explanation-idle' : 'student-explanation-loading',
      status === 'idle'
        ? `사건 ID: ${eventId} — 선택한 기록의 AI 설명을 요청하기 전입니다.`
        : `설명 요청 중입니다. (사건 ID: ${eventId})`,
    ));
    return root;
  }

  if (status !== 'ok' || !res.data || typeof res.data !== 'object') {
    return renderExplanationErrorBox('CONTRACT_MISMATCH', 'AI 설명 형식을 확인할 수 없습니다.', '이전 설명을 표시하지 않습니다.', true);
  }

  const data = res.data;
  if (data.executed === true) {
    return renderExplanationErrorBox(
      'EXECUTED_REJECTED',
      '이미 실행되었다고 표시된 AI 설명은 사용할 수 없습니다.',
      '설명·제안만으로 조치가 실행된 것으로 처리하지 않습니다.',
      true,
    );
  }

  const evidenceList = Array.isArray(eventObj.evidence) ? eventObj.evidence : [];
  const evidenceMap = new Map();
  for (const ev of evidenceList) {
    if (ev && typeof ev.id === 'string' && ev.id.trim()) {
      evidenceMap.set(ev.id.trim(), typeof ev.text === 'string' ? ev.text : '');
    }
  }

  if (evidenceMap.size === 0) {
    return renderExplanationErrorBox(
      'INSUFFICIENT_EVIDENCE',
      '선택한 기록에 대조할 근거가 없어 설명을 성공으로 표시할 수 없습니다.',
      '근거가 없는 설명에는 성공 표식을 붙이지 않습니다.',
      true,
    );
  }

  const evidenceIds = Array.isArray(data.evidenceIds) ? data.evidenceIds : [];
  if (evidenceIds.length === 0) {
    return renderExplanationErrorBox(
      'INSUFFICIENT_EVIDENCE',
      '인용된 근거 ID가 없어 설명을 성공으로 표시할 수 없습니다.',
      '근거가 하나도 없는 설명은 성공처럼 보여 주지 않습니다.',
      true,
    );
  }

  const missingIds = [];
  const duplicateIds = [];
  const seenIds = new Set();
  const matchedEvidence = [];
  for (const rawId of evidenceIds) {
    const id = typeof rawId === 'string' ? rawId.trim() : '';
    if (!id || !evidenceMap.has(id)) {
      missingIds.push(id || '확인 불가');
    } else if (seenIds.has(id)) {
      duplicateIds.push(id);
    } else {
      seenIds.add(id);
      matchedEvidence.push({ id, text: evidenceMap.get(id) });
    }
  }

  if (missingIds.length > 0) {
    return renderExplanationErrorBox(
      'EVIDENCE_MISMATCH',
      `근거가 맞지 않아 설명을 표시할 수 없습니다: ${missingIds.join(', ')}`,
      '선택한 기록의 근거 ID와 일치하지 않으며 없는 근거를 만들어 맞추지 않습니다.',
      true,
    );
  }

  if (duplicateIds.length > 0) {
    return renderExplanationErrorBox(
      'DUPLICATE_EVIDENCE',
      `중복된 근거 ID가 포함되어 설명을 표시할 수 없습니다: ${duplicateIds.join(', ')}`,
      '계약에 맞지 않는 설명에는 성공 표식을 붙이지 않습니다.',
      true,
    );
  }

  if (matchedEvidence.length === 0) {
    return renderExplanationErrorBox(
      'INSUFFICIENT_EVIDENCE',
      '일치하는 근거가 없어 설명을 성공으로 표시할 수 없습니다.',
      '근거가 없는 설명에는 성공 표식을 붙이지 않습니다.',
      true,
    );
  }

  // 성공 경로: 근거 검증을 모두 통과한 경우에만 event.id로 필수 속성 부여
  const okRoot = createEl('section', 'student-explanation-view');
  okRoot.setAttribute('data-student-component', 'explanation');
  okRoot.setAttribute('data-status', 'ok');
  okRoot.setAttribute('data-student-explanation-event', eventId);
  okRoot.setAttribute('aria-label', 'AI 사건 설명');
  okRoot.style.padding = '12px';
  okRoot.style.border = '1px solid #d0d5dd';
  okRoot.style.borderRadius = '8px';
  okRoot.style.display = 'grid';
  okRoot.style.gap = '8px';

  okRoot.appendChild(createEl('h4', 'student-explanation-title', 'AI 설명(참고용)'));
  okRoot.appendChild(createEl('p', 'student-explanation-event-id', `사건 ID: ${eventId}`));
  okRoot.appendChild(createEl('p', 'student-explanation-summary', typeof data.summary === 'string' ? data.summary : '요약 없음'));
  okRoot.appendChild(createEl('p', 'student-explanation-checked-at', `확인 시각: ${checkedAt}`));

  const evSec = createEl('section', 'student-explanation-evidence');
  evSec.appendChild(createEl('h5', 'student-explanation-sub', '인용한 근거'));
  const evUl = createEl('ul', 'student-explanation-evidence-list');
  for (const item of matchedEvidence) {
    evUl.appendChild(createEl('li', 'student-explanation-evidence-item', `${item.id} — ${item.text}`));
  }
  evSec.appendChild(evUl);
  okRoot.appendChild(evSec);

  const ruleSec = createEl('section', 'student-explanation-rules');
  ruleSec.appendChild(createEl('h5', 'student-explanation-sub', '규칙'));
  const rules = Array.isArray(eventObj.rules) ? eventObj.rules : [];
  if (rules.length === 0) {
    ruleSec.appendChild(createEl('p', 'student-explanation-empty', '표시할 규칙이 없습니다.'));
  } else {
    const ruleUl = createEl('ul', 'student-explanation-rules-list');
    for (const r of rules) {
      const rId = typeof r?.id === 'string' ? r.id : '확인 불가';
      const rText = typeof r?.text === 'string' ? r.text : '';
      ruleUl.appendChild(createEl('li', 'student-explanation-rule-item', `${rId} — ${rText}`));
    }
    ruleSec.appendChild(ruleUl);
  }
  okRoot.appendChild(ruleSec);

  const stateSec = createEl('section', 'student-explanation-state');
  stateSec.appendChild(createEl('h5', 'student-explanation-sub', '확인 불가 상태'));
  const unknowns = formatStateUnknownList(eventObj.state);
  if (unknowns.length === 0) {
    stateSec.appendChild(createEl('p', 'student-explanation-unknown-none', '없음'));
  } else {
    const unkUl = createEl('ul', 'student-explanation-unknown-list');
    for (const u of unknowns) {
      unkUl.appendChild(createEl('li', 'student-explanation-unknown-item', u));
    }
    stateSec.appendChild(unkUl);
  }
  okRoot.appendChild(stateSec);

  const propSec = createEl('section', 'student-explanation-proposals');
  propSec.appendChild(createEl('h5', 'student-explanation-sub', '제안(참고용 · 미실행)'));
  const proposals = Array.isArray(data.proposals) ? data.proposals : [];
  const supportedActions = Array.isArray(eventObj.supportedActions) ? eventObj.supportedActions : [];

  if (proposals.length === 0) {
    const reasonText = supportedActions.length === 0
      ? '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).'
      : 'AI가 제안한 조치가 없습니다.';
    propSec.appendChild(createEl('p', 'student-explanation-proposals-empty', reasonText));
  } else {
    const propUl = createEl('ul', 'student-explanation-proposals-list');
    for (const p of proposals) {
      const act = typeof p?.action === 'string' ? p.action : '확인 불가';
      const reason = typeof p?.reason === 'string' ? p.reason : '';
      propUl.appendChild(createEl('li', 'student-explanation-proposal-item', `${act} — ${reason} (사람 확인이 필요하며 실행되지 않았습니다)`));
    }
    propSec.appendChild(propUl);
  }
  okRoot.appendChild(propSec);

  return okRoot;
}
const KNOWN_ACTION_STATUSES = new Set([
  'idle',
  'loading',
  'prepared',
  'executing',
  'pending',
  'succeeded',
  'denied',
  'failed',
  'unknown',
  'expired',
  'error',
]);

function hasPrintableActionValue(value) {
  return (typeof value === 'string' && value.trim().length > 0)
    || (typeof value === 'number' && Number.isFinite(value));
}

function toPrintableActionString(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function formatActionStatusMeta(status) {
  switch (status) {
    case 'idle':
      return {
        label: '아직 미실행(idle)',
        note: '실행된 보안 조치가 없습니다. AI 설명·제안만으로 조치가 실행되지 않습니다.',
        isAlert: false,
      };
    case 'loading':
      return {
        label: '조치 준비 또는 결과 조회 중(loading)',
        note: '조치 준비 또는 연동 시스템 결과 조회를 진행 중입니다. 결과가 아직 확인되지 않았습니다(완료 아님).',
        isAlert: false,
      };
    case 'prepared':
      return {
        label: '준비됨·미실행(prepared)',
        note: '조치 준비만 되었으며 아직 실행되지 않았습니다. 사건·근거 ID·조치·실제 대상·확인 기한을 확인한 뒤 제공 화면의 ‘대상과 조치를 확인했으며 집행합니다’ 버튼으로 직접 진행하거나 ‘조치 화면 취소’로 닫으세요.',
        isAlert: false,
      };
    case 'executing':
      return {
        label: '서버에 전달 중(executing)',
        note: '조치 요청을 서버에 전달 중입니다. 결과가 아직 확인되지 않았습니다(완료 아님).',
        isAlert: false,
      };
    case 'pending':
      return {
        label: '서버 접수·처리 중(pending)',
        note: '서버가 요청을 받아 처리 중입니다. 서버가 받았다는 응답(ACK)은 실제 보안 효과가 아닙니다. 결과가 아직 확인되지 않았습니다(완료 아님).',
        isAlert: false,
      };
    case 'succeeded':
      return {
        label: '효과 확인(succeeded)',
        note: '연동 시스템 관측에서 실제 효과 적용(effectApplied: true)이 확인되었습니다.',
        isAlert: false,
      };
    case 'denied':
      return {
        label: '거절(denied)',
        note: '연동 시스템이 조치 요청을 거절했습니다.',
        isAlert: true,
      };
    case 'failed':
      return {
        label: '실패(failed)',
        note: '연동 시스템에서 조치가 실패했습니다.',
        isAlert: true,
      };
    case 'unknown':
      return {
        label: '결과 불명(unknown)',
        note: '효과 없음으로도 성공으로도 단정하지 마세요. 제공 화면의 ‘연동 시스템 결과만 재조회’ 버튼으로 결과만 다시 조회하세요.',
        isAlert: true,
      };
    case 'expired':
      return {
        label: '확인 기한 지남(expired)',
        note: '조치 확인 기한이 지났습니다. 제공 화면에서 다시 준비하세요.',
        isAlert: true,
      };
    case 'error':
      return {
        label: '요청 처리 안 됨(error)',
        note: '요청이 처리되지 않았습니다. 오류 내용을 확인하고 필요하면 직접 다시 시도하세요.',
        isAlert: true,
      };
    default:
      return {
        label: '결과 불명(unknown)',
        note: '상태 값을 확인할 수 없습니다. 효과 없음으로도 성공으로도 단정하지 말고 결과만 다시 조회하세요.',
        isAlert: true,
      };
  }
}

function renderActionView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const rawStatus = typeof safeInput.status === 'string' && safeInput.status.trim()
    ? safeInput.status.trim()
    : 'idle';
  const incomingStatus = KNOWN_ACTION_STATUSES.has(rawStatus) ? rawStatus : 'unknown';

  const eventObj = safeInput.event && typeof safeInput.event === 'object' ? safeInput.event : null;
  const eventId = toPrintableActionString(eventObj?.id) || null;
  const evidenceIds = Array.isArray(eventObj?.evidence)
    ? eventObj.evidence.map((ev) => toPrintableActionString(ev?.id)).filter(Boolean)
    : [];
  const supportedActions = Array.isArray(eventObj?.supportedActions) ? eventObj.supportedActions : [];

  const actionId = toPrintableActionString(safeInput.actionId) || null;
  const targetObj = safeInput.target && typeof safeInput.target === 'object' ? safeInput.target : null;
  const targetId = toPrintableActionString(targetObj?.id) || null;
  const targetGeneration = hasPrintableActionValue(targetObj?.generation)
    ? toPrintableActionString(targetObj.generation)
    : null;

  const receiptObj = safeInput.receipt && typeof safeInput.receipt === 'object' ? safeInput.receipt : null;
  const requestId = toPrintableActionString(receiptObj?.requestId) || null;
  const receiptId = toPrintableActionString(receiptObj?.receiptId) || null;
  const receiptEventId = toPrintableActionString(receiptObj?.eventId) || null;
  const receiptActionId = toPrintableActionString(receiptObj?.actionId) || null;
  const receiptStatus = toPrintableActionString(receiptObj?.status) || null;
  const receiptVersion = hasPrintableActionValue(receiptObj?.version)
    ? toPrintableActionString(receiptObj.version)
    : null;
  const receiptReplayed = typeof receiptObj?.replayed === 'boolean' ? receiptObj.replayed : null;

  const observationObj = safeInput.observation && typeof safeInput.observation === 'object'
    ? safeInput.observation
    : null;
  const observedAt = toPrintableActionString(observationObj?.observedAt) || null;
  const effectApplied = observationObj?.effectApplied;

  const confirmationExpiresAt = toPrintableActionString(safeInput.confirmationExpiresAt) || null;
  const safeMessage = sanitizeSafeErrorText(safeInput.message, '');

  const eventMismatch = Boolean(receiptEventId && eventId && receiptEventId !== eventId);
  const actionMismatch = Boolean(receiptActionId && actionId && receiptActionId !== actionId);
  const hasIntentMismatch = eventMismatch || actionMismatch;

  let effectiveStatus = incomingStatus;
  let downgradeReason = '';

  if (incomingStatus === 'succeeded') {
    if (effectApplied !== true) {
      effectiveStatus = 'unknown';
      downgradeReason = '전달된 상태는 succeeded이지만 실제 효과 관측(observation.effectApplied === true)이 확인되지 않아 결과 불명(unknown)으로 처리합니다.';
    } else if (hasIntentMismatch) {
      effectiveStatus = 'unknown';
      downgradeReason = '영수증의 사건·조치 식별자가 현재 사건·조치와 일치하지 않아 결과 불명(unknown)으로 처리합니다.';
    }
  } else if (hasIntentMismatch && incomingStatus !== 'idle') {
    downgradeReason = '주의: 영수증의 사건·조치 식별자가 현재 선택 대상과 일치하지 않습니다. 현재 대상에 확정 적용하지 마세요.';
  }

  const meta = formatActionStatusMeta(effectiveStatus);

  const root = createEl('section', 'student-action-view');
  root.setAttribute('data-student-component', 'action');
  root.setAttribute('data-status', effectiveStatus);
  root.setAttribute('data-action-state', effectiveStatus);
  if (rawStatus !== effectiveStatus) {
    root.setAttribute('data-raw-status', rawStatus);
  }
  if (eventId) {
    root.setAttribute('data-student-action-event', eventId);
  }
  if (requestId && !hasIntentMismatch) {
    root.setAttribute('data-student-action-request', requestId);
  }
  root.setAttribute('aria-label', '보안 조치 요청 상태 및 결과');
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '8px';

  const head = createEl('div', 'student-action-head');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.gap = '8px';
  head.style.flexWrap = 'wrap';
  const title = createEl('h4', 'student-action-title', '보안 조치 상태');
  title.style.margin = '0';
  head.appendChild(title);

  const badge = createEl('strong', `student-action-badge student-action-badge-${effectiveStatus}`, meta.label);
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '999px';
  badge.style.border = '1px solid #98a2b3';
  badge.style.fontSize = '0.9em';
  head.appendChild(badge);
  root.appendChild(head);

  const statusBox = createEl('div', 'student-action-status-box');
  statusBox.setAttribute('role', meta.isAlert ? 'alert' : 'status');
  statusBox.style.padding = '10px';
  statusBox.style.borderRadius = '6px';
  statusBox.style.border = meta.isAlert
    ? '1px solid #d92d20'
    : (effectiveStatus === 'succeeded' ? '1px solid #10b981' : '1px solid #667085');
  statusBox.style.backgroundColor = meta.isAlert
    ? '#fef3f2'
    : (effectiveStatus === 'succeeded' ? '#ecfdf5' : '#f8fafc');
  statusBox.style.color = meta.isAlert
    ? '#912018'
    : (effectiveStatus === 'succeeded' ? '#065f46' : '#101828');
  statusBox.style.display = 'grid';
  statusBox.style.gap = '4px';

  const noteP = createEl('p', 'student-action-status-note', meta.note);
  noteP.style.margin = '0';
  statusBox.appendChild(noteP);

  if (downgradeReason) {
    const downP = createEl('p', 'student-action-downgrade-reason', downgradeReason);
    downP.style.margin = '0';
    downP.style.fontWeight = '700';
    statusBox.appendChild(downP);
  }

  let errMsgRendered = '';
  if (effectiveStatus === 'error') {
    const errCode = sanitizeSafeErrorText(safeInput.error?.code, 'UNVERIFIED');
    errMsgRendered = sanitizeSafeErrorText(safeInput.error?.message, '오류 세부 정보를 확인할 수 없습니다.');
    const errP = createEl('p', 'student-action-error', `요청 처리 안 됨 [${errCode}]: ${errMsgRendered}`);
    errP.style.margin = '0';
    errP.style.fontWeight = '700';
    statusBox.appendChild(errP);
  }

  if (safeMessage && (effectiveStatus !== 'error' || safeMessage !== errMsgRendered)) {
    const msgP = createEl('p', 'student-action-message', `안내 메시지: ${safeMessage}`);
    msgP.style.margin = '0';
    statusBox.appendChild(msgP);
  }

  if (effectiveStatus === 'succeeded') {
    const obsP = createEl(
      'p',
      'student-action-effect-verified',
      `effectApplied: true · 관측 시각: ${observedAt || '확인 불가'} · receiptId: ${receiptId || '확인 불가'}`,
    );
    obsP.style.margin = '0';
    obsP.style.fontWeight = '700';
    statusBox.appendChild(obsP);
  }

  if (receiptReplayed === true) {
    const replayP = createEl(
      'p',
      'student-action-replayed',
      '중복 요청 재응답(replayed: true): 기존 요청에 대한 재응답이며 새 조치를 중복 실행하지 않았습니다.',
    );
    replayP.style.margin = '0';
    replayP.style.fontWeight = '600';
    statusBox.appendChild(replayP);
  }

  root.appendChild(statusBox);

  const dl = createEl('dl', 'student-action-dl');
  dl.style.margin = '0';
  dl.style.display = 'grid';
  dl.style.gridTemplateColumns = 'auto 1fr';
  dl.style.gap = '6px 12px';

  if (eventId) createDecisionRow(dl, 'event.id', eventId);
  if (evidenceIds.length > 0) createDecisionRow(dl, '근거 ID', evidenceIds.join(', '));
  if (actionId) createDecisionRow(dl, 'actionId', actionId);
  if (targetId) createDecisionRow(dl, 'target.id', targetId);
  if (targetGeneration !== null) createDecisionRow(dl, 'target.generation', targetGeneration);
  if (confirmationExpiresAt) {
    createDecisionRow(dl, '확인 기한', confirmationExpiresAt);
  } else if (effectiveStatus === 'prepared') {
    createDecisionRow(dl, '확인 기한', '확인 불가');
  }
  if (requestId) createDecisionRow(dl, 'receipt.requestId', requestId);
  if (receiptId) createDecisionRow(dl, 'receipt.receiptId', receiptId);
  if (receiptStatus) createDecisionRow(dl, 'receipt.status', receiptStatus);
  if (receiptVersion !== null) createDecisionRow(dl, 'receipt.version', receiptVersion);
  if (receiptReplayed !== null) createDecisionRow(dl, 'receipt.replayed', String(receiptReplayed));
  if (receiptEventId && eventMismatch) createDecisionRow(dl, 'receipt.eventId(불일치)', receiptEventId);
  if (receiptActionId && actionMismatch) createDecisionRow(dl, 'receipt.actionId(불일치)', receiptActionId);
  if (observedAt) createDecisionRow(dl, 'observation.observedAt', observedAt);
  if (typeof effectApplied === 'boolean') createDecisionRow(dl, 'observation.effectApplied', String(effectApplied));

  if (dl.children.length > 0) {
    root.appendChild(dl);
  }

  if (eventObj && supportedActions.length === 0) {
    const scopeP = createEl(
      'p',
      'student-action-scope-note',
      '현재 기록에는 연동 시스템이 지원하는 조치가 없어(supportedActions 빈 배열) 조치 준비 버튼이 나오지 않는 것이 정상입니다.',
    );
    scopeP.style.margin = '0';
    scopeP.style.fontSize = '0.85em';
    scopeP.style.color = '#475467';
    root.appendChild(scopeP);
  }

  const guideP = createEl(
    'p',
    'student-action-control-guide',
    '조치 준비·실행 확인·결과 재조회·조치 화면 취소는 제공 화면의 버튼을 직접 사용하세요. ‘조치 화면 취소’는 이미 서버에 전달된 조치 효과를 되돌리지 않습니다.',
  );
  guideP.style.margin = '0';
  guideP.style.fontSize = '0.85em';
  guideP.style.color = '#475467';
  root.appendChild(guideP);

  return root;
}

const EXACT_PACKAGE_VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function getVulnOverallMeta(dataStatus) {
  switch (dataStatus) {
    case 'complete':
      return {
        label: '모두 조회(complete)',
        desc: 'package-lock.json과 설치된 node_modules 메타데이터를 대조한 범위에서 허용된 공개 패키지 조회를 마쳤습니다.',
        isAlert: false,
      };
    case 'partial':
      return {
        label: '일부 조회 실패(partial)',
        desc: '일부 패키지 조회에 실패했습니다. 이미 받은 취약점 ID는 유지하며, 실패·미조회 항목은 ‘취약점 없음’이 아닙니다.',
        isAlert: true,
      };
    case 'not_checked':
      return {
        label: '아직 조회 안 함(not_checked)',
        desc: '승인된 공개 조회 대상이 없거나 아직 조회하지 않은 미조회 상태입니다. ‘취약점 없음’이 아닙니다.',
        isAlert: false,
      };
    case 'not_configured':
      return {
        label: '조회 준비 미완료·프로젝트 설정 없음(not_configured)',
        desc: '조회 대상 프로젝트 설정이 필요합니다(운영자 준비 항목, 허용 목록이 비어 있으면 정상). ‘취약점 없음’이 아닙니다.',
        isAlert: false,
      };
    case 'unverifiable':
      return {
        label: 'lock 파일 확인 불가(unverifiable)',
        desc: 'package-lock.json 또는 설치된 패키지 버전 메타데이터를 확인할 수 없습니다. ‘취약점 없음’이 아닙니다.',
        isAlert: true,
      };
    default:
      return {
        label: '조회 확인 불가(unverifiable)',
        desc: '전체 조회 상태를 확인할 수 없습니다. ‘취약점 없음’이 아닙니다.',
        isAlert: true,
      };
  }
}

function getVulnPackageStatusLabel(pkgStatus, vulnCount) {
  if (pkgStatus === 'known_vulnerabilities') {
    return '알려진 항목 있음(known_vulnerabilities)';
  }
  if (pkgStatus === 'none_found') {
    return vulnCount > 0
      ? '알려진 항목 없음(none_found) · 전달된 ID 함께 표시(확인 필요)'
      : '알려진 항목 없음(none_found) — 조회 범위 기준, 전체 안전 보장 아님';
  }
  if (pkgStatus === 'unverifiable') {
    return vulnCount > 0
      ? '일부 확인·전체 조회 확인 불가(unverifiable)'
      : '조회 확인 불가(unverifiable) — 취약점 없음 아님';
  }
  return vulnCount > 0
    ? '일부 확인·전체 조회 확인 불가(unknown)'
    : '조회 확인 불가(unknown) — 취약점 없음 아님';
}

function renderVulnerabilitiesView(input) {
  const safeInput = input && typeof input === 'object' ? input : {};
  const rawStatus = typeof safeInput.status === 'string' && safeInput.status.trim()
    ? safeInput.status.trim()
    : 'idle';
  const status = rawStatus === 'idle' || rawStatus === 'loading' || rawStatus === 'error' || rawStatus === 'ok'
    ? rawStatus
    : 'error';
  const rawMode = typeof safeInput.mode === 'string' && safeInput.mode.trim()
    ? safeInput.mode.trim()
    : null;
  const modeKey = rawMode || 'unknown';

  const root = createEl('section', 'student-vulnerabilities-view');
  root.setAttribute('data-student-component', 'vulnerabilities');
  root.setAttribute('data-status', status);
  root.setAttribute('data-mode', modeKey);
  root.setAttribute('aria-label', '설치 패키지 버전 및 OSV 취약점 조회 결과');
  root.style.padding = '12px';
  root.style.border = '1px solid #d0d5dd';
  root.style.borderRadius = '8px';
  root.style.display = 'grid';
  root.style.gap = '8px';

  const head = createEl('div', 'student-vuln-head');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.gap = '8px';
  head.style.flexWrap = 'wrap';
  const title = createEl('h4', 'student-vuln-title', '설치 패키지 · OSV 알려진 취약점 조회');
  title.style.margin = '0';
  head.appendChild(title);
  head.appendChild(createEventsModeBadge(rawMode));
  root.appendChild(head);

  const scopeNote = createEl(
    'p',
    'student-vuln-osv-scope',
    'OSV는 알려진 취약점 데이터베이스입니다. 조회 결과가 없다는 사실(none_found)만으로 해당 패키지나 앱 전체가 안전하다고 보장할 수 없습니다.',
  );
  scopeNote.style.margin = '0';
  scopeNote.style.fontSize = '0.85em';
  scopeNote.style.color = '#475467';
  root.appendChild(scopeNote);

  const manualNote = createEl(
    'p',
    'student-vuln-manual-note',
    '자동으로 다시 조회하지 않습니다. 조회·취소·재조회는 보호 현황의 제공 화면 버튼을 직접 누르세요. 새 조회나 취소 시 이전 표는 현재 결과로 남기지 않습니다.',
  );
  manualNote.style.margin = '0';
  manualNote.style.fontSize = '0.85em';
  manualNote.style.color = '#475467';
  root.appendChild(manualNote);

  if (status === 'idle') {
    root.setAttribute('data-vuln-state', 'idle');
    const p = createEl('p', 'student-vuln-idle', '조회 전입니다. 이전 조회 결과 표는 표시하지 않습니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    root.appendChild(p);
    return root;
  }

  if (status === 'loading') {
    root.setAttribute('data-vuln-state', 'loading');
    const p = createEl('p', 'student-vuln-loading', '조회 중입니다. 이전 조회 표는 표시하지 않습니다.');
    p.setAttribute('role', 'status');
    p.style.margin = '0';
    p.style.fontWeight = '600';
    root.appendChild(p);
    return root;
  }

  if (status === 'error') {
    root.setAttribute('data-vuln-state', 'error');
    const code = sanitizeSafeErrorText(safeInput.error?.code, 'UNVERIFIED');
    const message = sanitizeSafeErrorText(
      safeInput.error?.message,
      rawStatus === 'error' ? '오류 세부 정보를 확인할 수 없습니다.' : '조회 상태 형식을 확인할 수 없습니다.',
    );

    const errBox = createEl('div', 'student-vuln-error');
    errBox.setAttribute('role', 'alert');
    errBox.style.padding = '10px';
    errBox.style.borderRadius = '6px';
    errBox.style.border = '1px solid #d92d20';
    errBox.style.backgroundColor = '#fef3f2';
    errBox.style.color = '#912018';
    errBox.style.display = 'grid';
    errBox.style.gap = '4px';

    const msgP = createEl('p', 'student-vuln-error-message', `조회 실패: [${code}] ${message}`);
    msgP.style.margin = '0';
    msgP.style.fontWeight = '700';
    errBox.appendChild(msgP);

    const warnP = createEl(
      'p',
      'student-vuln-error-note',
      '조회 실패는 ‘취약점 없음’이 아닙니다. 이전 표는 지웠으며, 보호 현황의 ‘설치 패키지 조회’ 버튼을 직접 눌러 다시 조회하세요.',
    );
    warnP.style.margin = '0';
    warnP.style.fontSize = '0.9em';
    errBox.appendChild(warnP);

    root.appendChild(errBox);
    return root;
  }

  const data = safeInput.data && typeof safeInput.data === 'object' ? safeInput.data : null;
  if (!data) {
    const errBox = createEl('div', 'student-vuln-error');
    errBox.setAttribute('role', 'alert');
    errBox.style.padding = '10px';
    errBox.style.borderRadius = '6px';
    errBox.style.border = '1px solid #d92d20';
    errBox.style.backgroundColor = '#fef3f2';
    errBox.style.color = '#912018';
    errBox.appendChild(createEl('p', 'student-vuln-error-message', '조회 실패: 조회 데이터 형식을 확인할 수 없습니다. ‘취약점 없음’이 아닙니다.'));
    root.appendChild(errBox);
    return root;
  }

  const rawDataStatus = typeof data.status === 'string' && data.status.trim()
    ? data.status.trim()
    : 'unverifiable';
  const dataStatus = rawDataStatus === 'complete'
    || rawDataStatus === 'partial'
    || rawDataStatus === 'not_checked'
    || rawDataStatus === 'not_configured'
    || rawDataStatus === 'unverifiable'
    ? rawDataStatus
    : 'unverifiable';

  const metaInfo = getVulnOverallMeta(dataStatus);
  root.setAttribute('data-vulnerabilities-status', dataStatus);

  const summaryBox = createEl('div', `student-vuln-summary student-vuln-summary-${dataStatus}`);
  summaryBox.setAttribute('role', metaInfo.isAlert ? 'alert' : 'status');
  summaryBox.style.padding = '10px';
  summaryBox.style.borderRadius = '6px';
  summaryBox.style.border = metaInfo.isAlert
    ? '1px solid #d92d20'
    : (dataStatus === 'complete' ? '1px solid #10b981' : '1px solid #667085');
  summaryBox.style.backgroundColor = metaInfo.isAlert
    ? '#fef3f2'
    : (dataStatus === 'complete' ? '#ecfdf5' : '#f8fafc');
  summaryBox.style.color = metaInfo.isAlert
    ? '#912018'
    : (dataStatus === 'complete' ? '#065f46' : '#101828');
  summaryBox.style.display = 'grid';
  summaryBox.style.gap = '4px';

  summaryBox.appendChild(createEl('strong', 'student-vuln-overall-status', metaInfo.label));
  const descP = createEl('p', 'student-vuln-overall-desc', metaInfo.desc);
  descP.style.margin = '0';
  summaryBox.appendChild(descP);
  root.appendChild(summaryBox);

  const lockfileVersion = (typeof data.lockfileVersion === 'number' && Number.isFinite(data.lockfileVersion))
    || (typeof data.lockfileVersion === 'string' && data.lockfileVersion.trim())
    ? String(data.lockfileVersion).trim()
    : '';
  const lockfileHash = typeof data.lockfileHash === 'string' && data.lockfileHash.trim()
    ? data.lockfileHash.trim()
    : '';
  const overallCheckedAt = typeof data.checkedAt === 'string' && data.checkedAt.trim()
    ? data.checkedAt.trim()
    : '';

  if (lockfileVersion || lockfileHash || overallCheckedAt) {
    const dl = createEl('dl', 'student-vuln-meta-dl');
    dl.style.margin = '0';
    dl.style.display = 'grid';
    dl.style.gridTemplateColumns = 'auto 1fr';
    dl.style.gap = '4px 12px';
    if (lockfileVersion) createDecisionRow(dl, 'lockfileVersion', lockfileVersion);
    if (lockfileHash) createDecisionRow(dl, 'lockfileHash', lockfileHash);
    if (overallCheckedAt) createDecisionRow(dl, 'checkedAt', overallCheckedAt);
    root.appendChild(dl);
  }

  const packages = Array.isArray(data.packages) ? data.packages : [];
  if (packages.length === 0) {
    const emptyMsg = (dataStatus === 'not_configured' || dataStatus === 'not_checked' || dataStatus === 'unverifiable')
      ? '조회 설정 미완료·미조회·확인 불가 상태이므로 표시할 패키지 목록이 없습니다. 이는 ‘취약점 없음’이 아닙니다.'
      : '표시할 조회 대상 패키지가 없습니다.';
    const emptyP = createEl('p', 'student-vuln-empty', emptyMsg);
    emptyP.setAttribute('role', 'status');
    emptyP.style.margin = '0';
    root.appendChild(emptyP);
    return root;
  }

  const tableWrap = createEl('div', 'student-vuln-table-wrap');
  tableWrap.style.overflowX = 'auto';

  const table = createEl('table', 'student-vuln-table');
  table.style.width = '100%';
  table.style.borderCollapse = 'collapse';
  table.style.fontSize = '0.9em';

  const caption = createEl('caption', 'student-vuln-caption', 'package-lock.json 기준 설치 패키지 및 OSV 취약점 조회 목록');
  caption.style.textAlign = 'left';
  caption.style.fontWeight = '600';
  caption.style.marginBottom = '6px';
  table.appendChild(caption);

  const thead = createEl('thead', 'student-vuln-thead');
  const headRow = createEl('tr', 'student-vuln-head-row');
  for (const colLabel of ['패키지(name)', '정확한 설치 버전(version)', '상태(status)', '알려진 취약점(id · modified)', '출처(source)', '조회 시각(checkedAt)']) {
    const th = createEl('th', 'student-vuln-th', colLabel);
    th.setAttribute('scope', 'col');
    th.style.textAlign = 'left';
    th.style.padding = '6px 8px';
    th.style.borderBottom = '1px solid #98a2b3';
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = createEl('tbody', 'student-vuln-tbody');
  for (const pkg of packages) {
    const safePkg = pkg && typeof pkg === 'object' ? pkg : {};
    const pkgName = typeof safePkg.name === 'string' && safePkg.name.trim() ? safePkg.name.trim() : '';
    const rawVersion = typeof safePkg.version === 'string' && safePkg.version.trim() ? safePkg.version.trim() : '';
    const isExactVersion = Boolean(rawVersion && EXACT_PACKAGE_VERSION_RE.test(rawVersion));
    const pkgStatus = typeof safePkg.status === 'string' && safePkg.status.trim() ? safePkg.status.trim() : 'unknown';
    const vulns = Array.isArray(safePkg.vulnerabilities) ? safePkg.vulnerabilities : [];
    const sourceText = typeof safePkg.source === 'string' && safePkg.source.trim() ? safePkg.source.trim() : '미전달';
    const pkgCheckedAt = typeof safePkg.checkedAt === 'string' && safePkg.checkedAt.trim() ? safePkg.checkedAt.trim() : '미전달';

    const tr = createEl('tr', 'student-vuln-row');
    if (pkgName) tr.setAttribute('data-student-package-name', pkgName);
    if (isExactVersion) tr.setAttribute('data-student-package-version', rawVersion);

    const makeTd = (cls, txt) => {
      const td = createEl('td', cls, txt);
      td.style.padding = '6px 8px';
      td.style.borderBottom = '1px solid #eaecf0';
      td.style.verticalAlign = 'top';
      return td;
    };

    tr.appendChild(makeTd('student-vuln-name', pkgName || '확인 불가'));

    const versionDisplay = isExactVersion
      ? rawVersion
      : (rawVersion ? '확인 불가 (범위 표기 제외: 정확한 설치 버전 아님)' : '확인 불가');
    tr.appendChild(makeTd('student-vuln-version', versionDisplay));

    tr.appendChild(makeTd('student-vuln-pkg-status', getVulnPackageStatusLabel(pkgStatus, vulns.length)));

    const vulnTd = makeTd('student-vuln-items', '');
    if (vulns.length > 0) {
      const ul = createEl('ul', 'student-vuln-id-list');
      ul.style.margin = '0';
      ul.style.paddingLeft = '16px';
      ul.style.display = 'grid';
      ul.style.gap = '2px';
      for (const v of vulns) {
        const safeV = v && typeof v === 'object' ? v : {};
        const vId = typeof safeV.id === 'string' && safeV.id.trim() ? safeV.id.trim() : '확인 불가';
        const vMod = typeof safeV.modified === 'string' && safeV.modified.trim() ? safeV.modified.trim() : '확인 불가';
        ul.appendChild(createEl('li', 'student-vuln-id-item', `${vId} — modified: ${vMod}`));
      }
      vulnTd.appendChild(ul);
    } else if (pkgStatus === 'none_found') {
      vulnTd.textContent = '조회 범위에서 알려진 항목 없음';
    } else if (pkgStatus === 'known_vulnerabilities') {
      vulnTd.textContent = '세부 취약점 ID 확인 불가';
    } else {
      vulnTd.textContent = '조회 확인 불가(취약점 없음으로 단정하지 않음)';
    }
    tr.appendChild(vulnTd);

    tr.appendChild(makeTd('student-vuln-source', sourceText));
    tr.appendChild(makeTd('student-vuln-checked-at', pkgCheckedAt));
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  tableWrap.appendChild(table);
  root.appendChild(tableWrap);

  return root;
}

export function createStudentView() {
  return {
    renderIdentity(input) {
      const safeInput = input && typeof input === 'object' ? input : {};
      const root = createEl('div', 'student-identity-view');
      root.setAttribute('data-student-component', 'identity');
      root.style.display = 'grid';
      root.style.gap = '12px';

      root.appendChild(renderMeSection(safeInput.me));
      root.appendChild(renderDevicesSection(safeInput.devices));
      root.appendChild(renderSessionsSection(safeInput.sessions));

      return root;
    },
    renderDecision(input) { return renderDecisionView(input); },
    renderEvents(input) { return renderEventsView(input); },
    renderStatus(input) { return renderStatusView(input); },
    renderVulnerabilities(input) { return renderVulnerabilitiesView(input); },
    renderAiConnection(input) { return renderAiConnectionView(input); },
    renderExplanation(input) { return renderExplanationView(input); },
    renderAction(input) { return renderActionView(input); },
  };
}
