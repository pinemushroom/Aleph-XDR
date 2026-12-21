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
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
