// Interactive Workflow Blueprint Component for Contact Form
// Vanilla JavaScript port styled after interactive-workflow-blueprint.tsx

(function () {
  const FIELD_ICONS = {
    header:
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="m9 10 2 2 4-4"/>',
    firstName:
      '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    lastName:
      '<rect width="18" height="14" x="3" y="5" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M14 10h4"/><path d="M14 14h4"/>',
    email:
      '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    subject:
      '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/>',
    message:
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/>',
    deliver:
      '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    thankyou:
      '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m16 19 2 2 4-4"/>',
  };

  function isEmailValid(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((val || '').trim());
  }

  function svgEl(tag, attrs, children) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const ch of children) {
        if (ch) el.appendChild(ch);
      }
    }
    return el;
  }

  function createWorkflowForm(mountEl, options) {
    if (!mountEl) return null;
    const opts = options || {};
    const recipientEmail = opts.recipientEmail || 'dhyey2112004@gmail.com';
    const title = opts.title || 'Get In Touch · Message Workflow';

    const state = {
      values: {
        firstName: '',
        lastName: '',
        email: '',
        subject: '',
        message: '',
      },
      unlockedStep: 0, // 0 = only First Name visible initially
      activeStep: 0,
      showAll: false,
      submitted: false,
      submitting: false,
      deliveryMode: 'pending', // 'ajax' | 'fallback' | 'error'
      errorMessage: '',
      motionPaused: false,
    };

    const steps = [
      {
        key: 'firstName',
        stepLabel: 'Step 01 · Trigger',
        title: 'First Name',
        kind: 'trigger',
        hint: 'Fill your first name to reveal the next workflow step.',
        type: 'text',
        placeholder: 'e.g. Alex',
        validate: (v) => v.trim().length > 0,
      },
      {
        key: 'lastName',
        stepLabel: 'Step 02 · Identity',
        title: 'Last Name',
        kind: 'integration',
        hint: 'Add your last name to unlock your reply address.',
        type: 'text',
        placeholder: 'e.g. Morgan',
        validate: (v) => v.trim().length > 0,
      },
      {
        key: 'email',
        stepLabel: 'Step 03 · Reply Address',
        title: 'Email',
        kind: 'agent',
        hint: 'Enter a valid email so Dhyey can reply directly to you.',
        type: 'email',
        placeholder: 'you@example.com',
        validate: (v) => isEmailValid(v),
      },
      {
        key: 'subject',
        stepLabel: 'Step 04 · Context',
        title: 'Subject',
        kind: 'review',
        hint: 'What is this message about?',
        type: 'text',
        placeholder: 'Project inquiry, collaboration, hiring...',
        validate: (v) => v.trim().length > 0,
      },
      {
        key: 'message',
        stepLabel: 'Step 05 · Payload',
        title: 'Message',
        kind: 'integration',
        hint: 'Write your message to connect the delivery node.',
        type: 'textarea',
        placeholder: 'Type your message here...',
        validate: (v) => v.trim().length > 0,
      },
      {
        key: 'deliver',
        stepLabel: 'Step 06 · Delivery',
        title: 'Send Message',
        kind: 'delivery',
        hint: `Routes your message directly to ${recipientEmail} and confirms reception.`,
        type: 'submit',
        validate: () => state.submitted,
      },
    ];

    const root = document.createElement('section');
    root.className = 'wb-root';
    root.setAttribute('aria-label', title);
    root.dataset.animated = 'true';

    // Header
    const header = document.createElement('header');
    header.className = 'wb-header';
    header.innerHTML = `
      <span class="wb-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${FIELD_ICONS.header}</svg>
      </span>
      <div class="wb-heading">
        <h2>${title}</h2>
        <span>Interactive Workflow Blueprint &rarr; ${recipientEmail}</span>
      </div>
      <div class="wb-header-actions">
        <button type="button" class="wb-btn" data-action="toggle-all">Show all steps</button>
        <button type="button" class="wb-btn" data-action="reset">Reset flow</button>
      </div>
    `;
    root.appendChild(header);

    // Form + Canvas wrapper
    const form = document.createElement('form');
    form.id = 'contactForm';
    form.noValidate = true;

    const canvas = document.createElement('div');
    canvas.className = 'wb-canvas';

    const stage = document.createElement('div');
    stage.className = 'wb-flow-stage';

    const edgesSvg = svgEl('svg', { class: 'wb-edges-svg', 'aria-hidden': 'true' });
    const flowGrid = document.createElement('div');
    flowGrid.className = 'wb-flow-grid';

    stage.appendChild(edgesSvg);
    stage.appendChild(flowGrid);
    canvas.appendChild(stage);

    const tools = document.createElement('div');
    tools.className = 'wb-tools';
    tools.setAttribute('role', 'group');
    tools.setAttribute('aria-label', 'Canvas controls');
    tools.innerHTML = `
      <button type="button" data-action="motion">Pause motion</button>
      <button type="button" data-action="toggle-all-tool">Expand all fields</button>
    `;
    canvas.appendChild(tools);
    form.appendChild(canvas);

    // Status footer
    const status = document.createElement('div');
    status.className = 'wb-status';
    status.innerHTML = `
      <span data-status-nodes><i aria-hidden="true"></i> 1 / 6 steps unlocked</span>
      <span data-status-live>Fill First Name to trigger the next step</span>
    `;
    form.appendChild(status);
    root.appendChild(form);

    mountEl.innerHTML = '';
    mountEl.appendChild(root);

    const nodeEls = new Map();
    let uidCounter = 0;

    function buildGlyphSvg(iconKey) {
      const svg = svgEl('svg', {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.85',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
      });
      svg.innerHTML = FIELD_ICONS[iconKey] || FIELD_ICONS.firstName;
      return svg;
    }

    function createFieldNode(step, index) {
      const node = document.createElement('div');
      node.className = 'wb-node';
      node.dataset.kind = step.kind;
      node.dataset.stepKey = step.key;

      if (index > 0) {
        const handleIn = document.createElement('span');
        handleIn.className = 'wb-handle wb-handle-in';
        handleIn.setAttribute('aria-hidden', 'true');
        node.appendChild(handleIn);
      }

      const handleOut = document.createElement('span');
      handleOut.className = 'wb-handle wb-handle-out';
      handleOut.setAttribute('aria-hidden', 'true');
      node.appendChild(handleOut);

      const head = document.createElement('div');
      head.className = 'wb-node-head';

      const glyph = document.createElement('span');
      glyph.className = 'wb-glyph';
      glyph.appendChild(buildGlyphSvg(step.key));
      head.appendChild(glyph);

      const titleWrap = document.createElement('div');
      titleWrap.className = 'wb-node-title-wrap';
      const strong = document.createElement('strong');
      strong.textContent = step.title;
      const small = document.createElement('small');
      small.textContent = step.stepLabel;
      titleWrap.appendChild(strong);
      titleWrap.appendChild(small);
      head.appendChild(titleWrap);

      const badge = document.createElement('span');
      badge.className = 'wb-step-state';
      badge.textContent = 'Waiting';
      head.appendChild(badge);
      node.appendChild(head);

      const body = document.createElement('div');
      body.className = 'wb-node-body';

      const hint = document.createElement('p');
      hint.className = 'wb-node-hint';
      hint.textContent = step.hint;
      body.appendChild(hint);

      if (step.type === 'submit') {
        const summary = document.createElement('div');
        summary.className = 'wb-summary-box';
        summary.dataset.role = 'summary';
        body.appendChild(summary);

        const err = document.createElement('p');
        err.className = 'wb-node-error';
        err.dataset.role = 'error';
        err.hidden = true;
        body.appendChild(err);

        const sendBtn = document.createElement('button');
        sendBtn.type = 'submit';
        sendBtn.className = 'wb-btn wb-btn-primary';
        sendBtn.dataset.role = 'submit-btn';
        sendBtn.innerHTML = 'Send Message <span aria-hidden="true">&#8599;</span>';
        body.appendChild(sendBtn);
      } else {
        const row = document.createElement('div');
        row.className = 'wb-field-row';

        let inputEl;
        if (step.type === 'textarea') {
          inputEl = document.createElement('textarea');
          inputEl.className = 'wb-textarea';
          inputEl.rows = 3;
        } else {
          inputEl = document.createElement('input');
          inputEl.className = 'wb-input';
          inputEl.type = step.type;
        }
        inputEl.id = step.key;
        inputEl.name = step.key;
        inputEl.placeholder = step.placeholder;
        inputEl.required = true;
        row.appendChild(inputEl);

        if (step.type !== 'textarea') {
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'wb-next-btn';
          nextBtn.textContent = 'Next \u2192';
          nextBtn.disabled = true;
          nextBtn.addEventListener('click', () => {
            advanceAndFocus(index + 1);
          });
          row.appendChild(nextBtn);
        }

        body.appendChild(row);

        if (step.type === 'textarea') {
          const footerRow = document.createElement('div');
          footerRow.style.display = 'flex';
          footerRow.style.justifyContent = 'flex-end';
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'wb-next-btn';
          nextBtn.textContent = 'Review & Send \u2192';
          nextBtn.disabled = true;
          nextBtn.addEventListener('click', () => {
            advanceAndFocus(index + 1);
          });
          footerRow.appendChild(nextBtn);
          body.appendChild(footerRow);
        }

        inputEl.addEventListener('focus', () => {
          state.activeStep = index;
          syncNodeChrome();
        });

        inputEl.addEventListener('input', () => {
          state.values[step.key] = inputEl.value;
          const valid = step.validate(inputEl.value);
          if (valid && state.unlockedStep < index + 1) {
            state.unlockedStep = index + 1;
            renderVisibleNodes();
          } else {
            syncNodeChrome();
            updateStatusText();
            updateDeliverySummary();
          }
        });

        inputEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && step.type !== 'textarea') {
            e.preventDefault();
            if (step.validate(inputEl.value)) {
              advanceAndFocus(index + 1);
            }
          }
        });
      }

      node.appendChild(body);
      return node;
    }

    function createThankYouNode() {
      const node = document.createElement('div');
      node.className = 'wb-node';
      node.dataset.kind = 'thankyou';
      node.dataset.stepKey = 'thankyou';
      node.dataset.completed = 'true';

      const handleIn = document.createElement('span');
      handleIn.className = 'wb-handle wb-handle-in';
      handleIn.setAttribute('aria-hidden', 'true');
      node.appendChild(handleIn);

      const head = document.createElement('div');
      head.className = 'wb-node-head';

      const glyph = document.createElement('span');
      glyph.className = 'wb-glyph';
      glyph.appendChild(buildGlyphSvg('thankyou'));
      head.appendChild(glyph);

      const titleWrap = document.createElement('div');
      titleWrap.className = 'wb-node-title-wrap';
      const strong = document.createElement('strong');
      strong.dataset.role = 'ty-title';
      strong.textContent = 'Thank You!';
      const small = document.createElement('small');
      small.dataset.role = 'ty-subtitle';
      small.textContent = 'Workflow Completed · Reply Queued';
      titleWrap.appendChild(strong);
      titleWrap.appendChild(small);
      head.appendChild(titleWrap);

      const badge = document.createElement('span');
      badge.className = 'wb-step-state';
      badge.textContent = 'Sent \u2713';
      head.appendChild(badge);
      node.appendChild(head);

      const body = document.createElement('div');
      body.className = 'wb-node-body';

      const msg = document.createElement('p');
      msg.className = 'wb-thankyou-text';
      msg.dataset.role = 'ty-message';
      body.appendChild(msg);

      const actions = document.createElement('div');
      actions.className = 'wb-thankyou-actions';

      const mailtoLink = document.createElement('a');
      mailtoLink.className = 'wb-btn';
      mailtoLink.dataset.role = 'ty-mailto';
      mailtoLink.textContent = `Open in email app (${recipientEmail})`;
      actions.appendChild(mailtoLink);

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'wb-btn wb-btn-primary';
      resetBtn.textContent = 'Send another message';
      resetBtn.addEventListener('click', resetFlow);
      actions.appendChild(resetBtn);

      body.appendChild(actions);
      node.appendChild(body);
      return node;
    }

    // Build all step nodes once so inputs preserve focus & values effortlessly
    steps.forEach((step, idx) => {
      nodeEls.set(step.key, createFieldNode(step, idx));
    });
    const thankYouNode = createThankYouNode();

    function advanceAndFocus(targetIdx) {
      if (targetIdx >= steps.length) return;
      if (state.unlockedStep < targetIdx) state.unlockedStep = targetIdx;
      state.activeStep = targetIdx;
      renderVisibleNodes();
      const targetStep = steps[targetIdx];
      const nextNode = nodeEls.get(targetStep.key);
      if (nextNode) {
        const field = nextNode.querySelector('input, textarea, button[type="submit"]');
        if (field) field.focus({ preventScroll: false });
      }
    }

    function updateDeliverySummary() {
      const deliverNode = nodeEls.get('deliver');
      if (!deliverNode) return;
      const summary = deliverNode.querySelector('[data-role="summary"]');
      const submitBtn = deliverNode.querySelector('[data-role="submit-btn"]');
      const errEl = deliverNode.querySelector('[data-role="error"]');
      const v = state.values;
      const fullName = [v.firstName.trim(), v.lastName.trim()].filter(Boolean).join(' ') || 'Visitor';
      const ready =
        steps[0].validate(v.firstName) &&
        steps[1].validate(v.lastName) &&
        steps[2].validate(v.email) &&
        steps[3].validate(v.subject) &&
        steps[4].validate(v.message);

      if (summary) {
        summary.innerHTML = `
          <div><strong>From:</strong> ${escapeHtml(fullName)} ${v.email ? `&lt;${escapeHtml(v.email)}&gt;` : ''}</div>
          <div><strong>To:</strong> ${escapeHtml(recipientEmail)}</div>
          <div><strong>Subject:</strong> ${escapeHtml(v.subject.trim() || '—')}</div>
        `;
      }
      if (submitBtn) {
        submitBtn.disabled = state.submitting || !ready;
        submitBtn.innerHTML = state.submitting
          ? 'Sending to Dhyey...'
          : state.submitted
            ? 'Sent \u2713'
            : 'Send Message <span aria-hidden="true">&#8599;</span>';
      }
      if (errEl) {
        errEl.hidden = !state.errorMessage;
        errEl.textContent = state.errorMessage;
      }
    }

    function syncNodeChrome() {
      steps.forEach((step, idx) => {
        const node = nodeEls.get(step.key);
        if (!node) return;
        const val = state.values[step.key];
        const completed = step.validate(val);
        node.dataset.completed = completed ? 'true' : 'false';
        node.dataset.active = state.activeStep === idx ? 'true' : 'false';

        const badge = node.querySelector('.wb-step-state');
        if (badge) {
          badge.textContent = completed ? 'Ready \u2713' : state.activeStep === idx ? 'Active' : 'Waiting';
        }
        const nextBtn = node.querySelector('.wb-next-btn');
        if (nextBtn) {
          nextBtn.disabled = !completed;
        }
      });
      updateDeliverySummary();
    }

    function updateStatusText() {
      const visibleLimit = state.showAll ? steps.length : Math.min(steps.length, state.unlockedStep + 1);
      const completedCount = steps.slice(0, 5).filter((s) => s.validate(state.values[s.key])).length + (state.submitted ? 1 : 0);
      const nodesSpan = status.querySelector('[data-status-nodes]');
      const liveSpan = status.querySelector('[data-status-live]');

      if (nodesSpan) {
        nodesSpan.innerHTML = `<i aria-hidden="true"></i> ${visibleLimit} / ${steps.length} workflow steps active &middot; ${completedCount} completed`;
      }
      if (liveSpan) {
        if (state.submitted) {
          liveSpan.textContent =
            state.deliveryMode === 'ajax'
              ? `Delivered to ${recipientEmail} · Thank-you note displayed`
              : `Thank-you displayed · Email client link ready for ${recipientEmail}`;
        } else {
          const nextIdx = steps.findIndex((s) => !s.validate(state.values[s.key]));
          const nextStep = steps[nextIdx >= 0 ? nextIdx : steps.length - 1];
          liveSpan.textContent = nextStep ? `Current step: ${nextStep.title}` : `Ready to deliver to ${recipientEmail}`;
        }
      }
    }

    function drawEdges() {
      const stageRect = stage.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height) return;

      const visibleNodes = [...flowGrid.children].filter((el) => el.classList.contains('wb-node'));
      edgesSvg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
      edgesSvg.innerHTML = '';

      if (visibleNodes.length < 2) return;

      const defs = svgEl('defs');
      edgesSvg.appendChild(defs);

      for (let i = 0; i < visibleNodes.length - 1; i++) {
        const fromNode = visibleNodes[i];
        const toNode = visibleNodes[i + 1];
        const r1 = fromNode.getBoundingClientRect();
        const r2 = toNode.getBoundingClientRect();

        const sameRow = Math.abs(r1.top - r2.top) < 40 && r2.left > r1.right - 20;

        let x1, y1, x2, y2, pathD;
        if (sameRow) {
          x1 = r1.right - stageRect.left;
          y1 = r1.top - stageRect.top + 37;
          x2 = r2.left - stageRect.left;
          y2 = r2.top - stageRect.top + 37;
          const cx = Math.max(36, (x2 - x1) * 0.5);
          pathD = `M ${x1} ${y1} C ${x1 + cx} ${y1}, ${x2 - cx} ${y2}, ${x2} ${y2}`;
        } else {
          // Cross-row or mobile vertical flow: connect cleanly through the vertical row gap
          x1 = r1.left - stageRect.left + r1.width * 0.5;
          y1 = r1.bottom - stageRect.top;
          x2 = r2.left - stageRect.left + r2.width * 0.5;
          y2 = r2.top - stageRect.top;
          const midY = (y1 + y2) * 0.5;
          pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        }

        const gradId = 'wb-grad-' + (++uidCounter);
        const grad = svgEl('linearGradient', {
          id: gradId,
          gradientUnits: 'userSpaceOnUse',
          x1,
          y1,
          x2,
          y2,
        }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#38bdf8' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#34d399' }),
        ]);
        defs.appendChild(grad);

        edgesSvg.appendChild(svgEl('path', { d: pathD, class: 'wb-edge-halo' }));
        edgesSvg.appendChild(svgEl('path', { d: pathD, class: 'wb-edge', stroke: `url(#${gradId})` }));
        edgesSvg.appendChild(svgEl('path', { d: pathD, class: 'wb-edge-pulse' }));
        edgesSvg.appendChild(svgEl('circle', { cx: x1, cy: y1, r: 4, class: 'wb-port' }));
        edgesSvg.appendChild(svgEl('circle', { cx: x2, cy: y2, r: 4, class: 'wb-port' }));
      }
    }

    function renderVisibleNodes() {
      const visibleLimit = state.showAll ? steps.length : Math.min(steps.length, state.unlockedStep + 1);
      const targetList = steps.slice(0, visibleLimit).map((s) => nodeEls.get(s.key));
      if (state.submitted) {
        targetList.push(thankYouNode);
      }

      // Sync DOM cleanly without detaching already-mounted focused nodes
      const currentChildren = [...flowGrid.children];
      const matches =
        currentChildren.length === targetList.length &&
        currentChildren.every((child, idx) => child === targetList[idx]);

      if (!matches) {
        // Remove extra nodes not in targetList
        currentChildren.forEach((ch) => {
          if (!targetList.includes(ch)) flowGrid.removeChild(ch);
        });
        targetList.forEach((node) => {
          if (!flowGrid.contains(node)) flowGrid.appendChild(node);
        });
      }

      syncNodeChrome();
      updateStatusText();
      requestAnimationFrame(drawEdges);
    }

    function buildMailtoHref() {
      const v = state.values;
      const fullName = [v.firstName.trim(), v.lastName.trim()].filter(Boolean).join(' ');
      const subject = encodeURIComponent(v.subject.trim() || 'Portfolio Contact');
      const body = encodeURIComponent(
        `Name: ${fullName}\nEmail: ${v.email.trim()}\n\nMessage:\n${v.message.trim()}`
      );
      return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
    }

    function updateThankYouCard(mode) {
      const firstName = state.values.firstName.trim() || 'there';
      const userEmail = state.values.email.trim();
      const tyTitle = thankYouNode.querySelector('[data-role="ty-title"]');
      const tySub = thankYouNode.querySelector('[data-role="ty-subtitle"]');
      const tyMsg = thankYouNode.querySelector('[data-role="ty-message"]');
      const tyMail = thankYouNode.querySelector('[data-role="ty-mailto"]');

      if (tyTitle) tyTitle.textContent = `Thank you, ${firstName}!`;
      if (tySub) {
        tySub.textContent =
          mode === 'ajax'
            ? `Delivered to ${recipientEmail}`
            : `Confirmation ready · Send via email app if offline`;
      }
      if (tyMsg) {
        tyMsg.textContent =
          mode === 'ajax'
            ? `Thank you for reaching out, ${firstName}! Your message has been sent to ${recipientEmail}, and Dhyey will get back to you at ${userEmail || 'your email'} soon.`
            : `Thank you, ${firstName}! Automated delivery could not reach the mail relay from this connection, so please click "Open in email app" below to dispatch your message straight to ${recipientEmail}.`;
      }
      if (tyMail) {
        tyMail.href = buildMailtoHref();
      }
    }

    async function handleSubmit(e) {
      e.preventDefault();
      if (state.submitting) return;

      // Validate all required inputs cleanly
      for (let i = 0; i < 5; i++) {
        const s = steps[i];
        if (!s.validate(state.values[s.key])) {
          state.errorMessage = `Please enter a valid ${s.title.toLowerCase()}.`;
          state.activeStep = i;
          state.unlockedStep = Math.max(state.unlockedStep, i);
          renderVisibleNodes();
          const field = nodeEls.get(s.key)?.querySelector('input, textarea');
          if (field) field.focus();
          return;
        }
      }

      state.errorMessage = '';
      state.submitting = true;
      updateDeliverySummary();

      const fullName = `${state.values.firstName.trim()} ${state.values.lastName.trim()}`;
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            firstName: state.values.firstName.trim(),
            lastName: state.values.lastName.trim(),
            email: state.values.email.trim(),
            _replyto: state.values.email.trim(),
            subject: state.values.subject.trim(),
            _subject: `Portfolio Contact: ${state.values.subject.trim()} — ${fullName}`,
            message: state.values.message.trim(),
            _template: 'table',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === 'false' || data.success === false) {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
        state.deliveryMode = 'ajax';
      } catch (_err) {
        state.deliveryMode = 'fallback';
      }

      state.submitting = false;
      state.submitted = true;
      updateThankYouCard(state.deliveryMode);
      renderVisibleNodes();
      thankYouNode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function resetFlow() {
      state.values = { firstName: '', lastName: '', email: '', subject: '', message: '' };
      state.unlockedStep = 0;
      state.activeStep = 0;
      state.submitted = false;
      state.submitting = false;
      state.errorMessage = '';
      steps.slice(0, 5).forEach((s) => {
        const el = nodeEls.get(s.key)?.querySelector('input, textarea');
        if (el) el.value = '';
      });
      renderVisibleNodes();
      const firstInput = nodeEls.get('firstName')?.querySelector('input');
      if (firstInput) firstInput.focus();
    }

    function toggleAllSteps() {
      state.showAll = !state.showAll;
      const btnA = root.querySelector('[data-action="toggle-all"]');
      const btnB = root.querySelector('[data-action="toggle-all-tool"]');
      const label = state.showAll ? 'Guided flow' : 'Show all steps';
      if (btnA) btnA.textContent = label;
      if (btnB) btnB.textContent = state.showAll ? 'Guided step-by-step' : 'Expand all fields';
      renderVisibleNodes();
    }

    form.addEventListener('submit', handleSubmit);
    root.querySelector('[data-action="toggle-all"]')?.addEventListener('click', toggleAllSteps);
    root.querySelector('[data-action="toggle-all-tool"]')?.addEventListener('click', toggleAllSteps);
    root.querySelector('[data-action="reset"]')?.addEventListener('click', resetFlow);
    root.querySelector('[data-action="motion"]')?.addEventListener('click', (e) => {
      state.motionPaused = !state.motionPaused;
      root.dataset.animated = String(!state.motionPaused);
      e.currentTarget.textContent = state.motionPaused ? 'Resume motion' : 'Pause motion';
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => requestAnimationFrame(drawEdges));
      ro.observe(stage);
    } else {
      window.addEventListener('resize', drawEdges);
    }

    renderVisibleNodes();

    return {
      el: root,
      reset: resetFlow,
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.InteractiveWorkflowBlueprint = {
    createWorkflowForm,
  };
})();
