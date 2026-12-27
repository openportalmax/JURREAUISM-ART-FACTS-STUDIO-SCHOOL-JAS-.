const curriculaPath = '/api/school/curricula';
const coursePath = '/api/school/courses';

export function setupCourses({ el, api, node, button, run, notify, refreshAssignments }) {
  const editor = el('curriculum-form');
  const picker = el('curriculum-lesson');
  const order = el('curriculum-order');
  const add = el('add-curriculum-lesson');
  const cancel = el('cancel-curriculum-edit');
  let authored = [];
  let selected = [];
  let editing;

  function choice(items, prompt, label, value) {
    const select = document.createElement('select');
    select.required = true;
    select.append(new Option(prompt, ''));
    items.forEach(item => select.append(new Option(label(item), value(item))));
    return select;
  }

  function field(labelText, control) {
    const label = node('label', labelText);
    label.append(control);
    return label;
  }

  function formWith(fields, label, action) {
    const form = document.createElement('form');
    form.append(...fields, node('button', label));
    form.addEventListener('submit', run(action));
    return form;
  }

  function renderOrder() {
    const available = authored.filter(lesson => !selected.some(item => item.id === lesson.id));
    picker.replaceChildren(new Option('Choose a private lesson', ''));
    available.forEach(lesson => picker.append(new Option(lesson.title, lesson.id)));
    add.disabled = available.length === 0 || selected.length === 30;
    order.replaceChildren(...selected.map(lesson => {
      const item = node('li', lesson.title + ' ');
      item.append(button('Remove ' + lesson.title, () => {
        selected = selected.filter(entry => entry.id !== lesson.id);
        renderOrder();
        picker.focus();
      }));
      return item;
    }));
  }

  function loadEditor(course) {
    editing = course;
    selected = course ? [...course.lessons] : [];
    editor.elements.title.value = course?.title ?? '';
    editor.elements.objective.value = course?.objective ?? '';
    el('curriculum-heading').textContent = course ? `Revise curriculum v${course.version}` : 'New curriculum';
    cancel.hidden = !course;
    renderOrder();
  }

  // Adding and removing lessons edits browser state only.
  add.addEventListener('click', () => {
    const lesson = authored.find(item => item.id === picker.value);
    if (!lesson) return notify('Choose a private lesson.');
    selected.push(lesson);
    renderOrder();
    (add.disabled ? editor.querySelector('button[type=submit]') : picker).focus();
  });
  cancel.addEventListener('click', () => { loadEditor(); editor.elements.title.focus(); });
  editor.addEventListener('submit', run(async () => {
    if (!selected.length) return notify('Add at least one private lesson.');
    const data = { title: editor.elements.title.value, objective: editor.elements.objective.value, lessonIds: selected.map(lesson => lesson.id) };
    const saved = await api(editing ? `${curriculaPath}/${editing.id}` : curriculaPath,
      editing ? { ...data, baseVersion: editing.version } : data);
    loadEditor();
    await refreshAssignments();
    notify(`Curriculum v${saved.version} saved.`);
  }));

  function withdrawal(enrolment) {
    const section = node('details', '');
    section.append(node('summary', 'Withdraw from course'));
    const reason = document.createElement('textarea');
    Object.assign(reason, { maxLength: 500, required: true });
    section.append(formWith([field('Withdrawal reason', reason)], 'Confirm withdrawal', async () => {
      await api(`/api/school/enrolments/${enrolment.id}/withdraw`, { reason: reason.value });
      await refreshAssignments();
      notify('Course access ended. Assessment history is retained.');
    }));
    return section;
  }

  function teachingItem(course, mayAuthor, roster) {
    const item = node('li', '');
    const route = `${coursePath}/${course.id}`;
    const { admissions } = course;
    const description = admissions.state === 'draft' ? 'Not open for enrolment'
      : `Enrolment ${admissions.state} for v${admissions.version} · ${course.activeCount} of ${admissions.capacity} places filled`;
    item.append(node('strong', `${course.title} · v${course.version}`), node('p', course.objective),
      node('p', course.lessons.map(lesson => lesson.title).join(' → ')), node('p', description));
    if (mayAuthor) {
      item.append(button('Revise curriculum: ' + course.title, () => {
        loadEditor(course);
        editor.elements.title.focus();
      }));
      const capacity = document.createElement('input');
      Object.assign(capacity, { type: 'number', min: 1, max: 100, required: true, value: admissions.capacity ?? 10 });
      item.append(formWith([field('Maximum enrolled students', capacity)], 'Open enrolment for current revision', async () => {
        await api(route + '/admissions', { state: 'open', version: course.version, capacity: capacity.valueAsNumber });
        await refreshAssignments();
        notify('Enrolment is open.');
      }));
      if (admissions.state === 'open') {
        item.append(button('Close enrolment', async () => {
          await api(route + '/admissions', { state: 'closed', version: admissions.version });
          await refreshAssignments();
          notify('New enrolment is closed. Current students keep access.');
        }));
        const eligible = roster.filter(student => !course.enrolments.some(entry => entry.studentId === student.id));
        if (eligible.length && course.activeCount < admissions.capacity) {
          const student = choice(eligible, 'Choose a student', entry => entry.name, entry => entry.id);
          item.append(formWith([field('Student to enrol', student)], 'Enrol student', async () => {
            await api(route + '/enrolments', { studentId: student.value, version: admissions.version });
            await refreshAssignments();
            notify('Student enrolled.');
          }));
        }
      }
    }
    if (course.enrolments.length) {
      const enrolments = node('ul', '');
      for (const entry of course.enrolments) {
        const enrolled = node('li', '');
        enrolled.append(node('strong', `${entry.student} · curriculum v${entry.version}`));
        if (mayAuthor) {
          const lesson = choice(entry.lessons, 'Choose an enrolled lesson', row => row.title, row => row.id);
          const brief = document.createElement('textarea');
          Object.assign(brief, { maxLength: 2000, required: true });
          enrolled.append(formWith([field('Course assignment lesson', lesson), field('Course assignment instructions', brief)],
            'Assign enrolled lesson', async () => {
              const assignment = await api('/api/school/assignments', {
                enrolmentId: entry.id, studentId: entry.studentId, lessonId: lesson.value, brief: brief.value
              });
              await refreshAssignments(assignment.id);
              notify('Course assignment created.');
            }));
        }
        enrolled.append(withdrawal(entry));
        enrolments.append(enrolled);
      }
      item.append(enrolments);
    }
    return item;
  }

  function learningItem(course) {
    const item = node('li', '');
    item.append(node('strong', `${course.title} · v${course.version}`));
    if (course.state === 'withdrawn') {
      item.append(node('p', 'Withdrawn. Past feedback remains under Assignments & assessment.'));
      return item;
    }
    item.append(node('p', course.objective), node('p', `${course.assessedLessonIds.length} of ${course.lessons.length} lessons assessed`));
    const sequence = node('ol', '');
    course.lessons.forEach(lesson => {
      const entry = node('li', '');
      entry.append(node('strong', lesson.title), node('p', lesson.instruction));
      sequence.append(entry);
    });
    item.append(sequence, withdrawal(course));
    return item;
  }

  return {
    async refresh(lessons, roster) {
      const { mayAuthor, teaching, learning } = await api(coursePath);
      authored = lessons;
      editor.hidden = !mayAuthor;
      renderOrder();
      el('teaching-courses').hidden = !mayAuthor && teaching.length === 0;
      el('teaching-course-list').replaceChildren(...(teaching.length
        ? teaching.map(course => teachingItem(course, mayAuthor, roster))
        : [node('li', 'No curricula yet. Save a private lesson to begin.')]));
      el('learning-course-list').replaceChildren(...(learning.length
        ? learning.map(learningItem) : [node('li', 'No course enrolments yet.')]));
    }
  };
}
