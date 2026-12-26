export function setupWorkforce({ el, api, node, button, list, run, notify, evidenceTargets }) {
  const states = {
    assigned: 'Assigned', accepted: 'Accepted', 'evidence-submitted': 'Evidence submitted',
    'changes-requested': 'Changes requested', blocked: 'Interrupted', reviewed: 'Reviewed locally', cancelled: 'Cancelled'
  };
  const actions = { review: 'Record local review', return: 'Request changes', resume: 'Resume rehearsal', cancel: 'Cancel rehearsal' };
  const root = '/api/workforce';
  let canCoordinate = false;

  function addField(form, label, control) {
    const wrapper = node('label', label);
    wrapper.append(control);
    form.append(wrapper);
  }
  function choice(name, options, placeholder) {
    const select = document.createElement('select');
    select.name = name;
    select.required = true;
    select.append(new Option(placeholder, ''), ...options.map(([value, label]) => new Option(label, value)));
    return select;
  }
  function note(form, label) {
    const input = document.createElement('textarea');
    Object.assign(input, { name: 'note', maxLength: 2000, required: true });
    addField(form, label, input);
  }
  function submit(form, title, onSubmit) {
    const control = node('button', title);
    control.type = 'submit';
    form.append(control);
    form.addEventListener('submit', run(() => onSubmit(Object.fromEntries(new FormData(form)))));
  }
  async function progress(item, input) {
    const result = await api(`${root}/assignments/${item.id}`, input);
    notify(`Rehearsal: ${states[result.state]}.`);
    await refresh();
    el(`rehearsal-${item.id}`)?.focus();
  }
  function assignment(item) {
    const entry = node('li', '');
    entry.id = `rehearsal-${item.id}`;
    entry.tabIndex = -1;
    entry.append(node('h4', item.deliverable), node('p', `${item.role} · ${states[item.state]}`),
      node('p', `Coordinator: ${item.coordinatorName} · Operator: ${item.assigneeName}`),
      node('p', `Request restrictions: ${item.restrictions}`), node('p', `Boundaries: ${item.boundaries}`),
      node('p', `Acceptance: ${item.acceptance}`), node('p', `Evidence required: ${item.evidenceRequired}`));
    const history = node('details', '');
    const events = node('ol', '');
    for (const event of item.history) {
      const line = node('li', `${states[event.state]} — ${event.actorName} · ${new Date(event.createdAt).toLocaleString()}`);
      if (event.details.evidence) line.append(node('p', `${event.details.evidence.title} · ${event.details.evidence.kind} v${event.details.evidence.revision}`));
      if (event.details.note) line.append(node('p', event.details.note));
      events.append(line);
    }
    history.append(node('summary', 'Assignment and evidence history'), events);
    entry.append(history);

    if (item.allowed.includes('accept')) entry.append(button('Accept rehearsal assignment', () => progress(item, { action: 'accept' })));
    if (item.allowed.includes('submit')) {
      const form = document.createElement('form');
      const targets = evidenceTargets();
      if (!targets.length) entry.append(node('p', 'Save an artwork, research note, archive entry, exhibition draft, or publication draft first.'));
      else {
        addField(form, 'Saved evidence revision', choice('evidence', targets.map(target => [target.value, target.label]), 'Choose a saved revision'));
        note(form, 'Evidence note');
        form.append(node('p', 'Submitting shares the revision reference, title, and note with the coordinator. The source record stays private.'));
        submit(form, 'Submit rehearsal evidence', async values => {
          const selected = targets.find(target => target.value === values.evidence);
          if (!selected) throw new Error('Choose a saved evidence revision.');
          await progress(item, { action: 'submit', recordId: selected.id, kind: selected.kind, revision: selected.version, note: values.note });
        });
        entry.append(form);
      }
    }
    if (item.allowed.includes('block')) {
      const form = document.createElement('form');
      note(form, 'Interruption reason');
      submit(form, 'Report interruption', values => progress(item, { action: 'block', note: values.note }));
      entry.append(form);
    }
    if (item.isCoordinator && item.allowed.length) {
      const form = document.createElement('form');
      addField(form, 'Coordinator decision', choice('action', item.allowed.map(action => [action, actions[action]]), 'Choose a decision'));
      note(form, 'Coordinator note');
      submit(form, 'Save rehearsal decision', input => progress(item, input));
      entry.append(form);
    }
    return entry;
  }

  async function refresh() {
    const data = await api(root);
    el('workforce-rehearsal').hidden = !data.enabled;
    canCoordinate = Boolean(data.coordinator);
    if (data.enabled) list('workforce-list', data.assignments, assignment, 'No rehearsal assignments for this account.');
  }

  function proposalControls(item, proposal) {
    if (!canCoordinate) return;
    const slot = node('div', '');
    const path = `${root}/proposals/${proposal.id}`;
    async function showOptions() {
      const state = await api(path);
      slot.replaceChildren();
      if (state.rehearsals.length) {
        slot.append(node('p', state.rehearsals.map(entry => `${entry.assigneeName} — ${states[entry.state]}`).join('; ')));
      }
      if (!state.prerequisitesReviewed) {
        slot.append(node('p', 'Review the prerequisite rehearsal assignments first.'));
        return;
      }
      if (!state.assignees.length) {
        if (!state.rehearsals.some(item => item.state !== 'cancelled')) slot.append(node('p', 'No eligible named operator has the matching local grant.'));
        return;
      }
      const form = document.createElement('form');
      addField(form, 'Rehearsal operator', choice('assignee', state.assignees.map(account => [account.id, account.name]), 'Choose a granted operator'));
      submit(form, 'Assign rehearsal work', async input => {
        const assigned = await api(path, input);
        notify('Local rehearsal assignment recorded.');
        await showOptions();
        await refresh();
        el(`rehearsal-${assigned.id}`)?.focus();
      });
      slot.append(form);
    }
    item.append(button('Prepare local assignment', showOptions), slot);
  }

  el('workforce-refresh').addEventListener('click', run(refresh));
  return { refresh, proposalControls };
}
