(() => {
  // ?embed=1: shown inside the front page's Deadlines tab. Hide the page frame,
  // open links in the full window and report the height to the parent page.
  const embedded = new URLSearchParams(location.search).get('embed') === '1' && window.parent !== window;
  if (embedded) {
    document.documentElement.classList.add('embedded');
    const base = document.createElement('base');
    base.target = '_top';
    document.head.append(base);
    const report = () => window.parent.postMessage({tpradarEmbedHeight: document.documentElement.scrollHeight}, location.origin);
    new ResizeObserver(report).observe(document.body);
    window.addEventListener('load', report);
  }
  const form = document.getElementById('deadline-form');
  const country = document.getElementById('jurisdiction');
  const calendar = document.getElementById('period-calendar');
  const calendarYear = document.getElementById('calendarYear');
  const periodEnd = document.getElementById('periodEnd');
  const fieldsPanel = document.getElementById('rule-fields');
  const rowsPanel = document.getElementById('deadline-rows');
  const status = document.getElementById('deadline-status');
  const rules = globalThis.TPDeadlineRules;
  for (const [code, rule] of Object.entries(rules).sort((a, b) => a[1].name.localeCompare(b[1].name, 'en'))) {
    country.add(new Option(rule.name, code));
  }
  const dates = globalThis.TPDeadlineDates;
  const answers = new Map();
  calendarYear.value = String(new Date().getFullYear());

  function selectedPeriod() {
    if (!calendar.checked) return {periodType: 'fiscal', periodStart: '', periodEnd: periodEnd.value};
    const year = calendarYear.value;
    const known = dates.valid(year + '-01-01');
    return {periodType: 'calendar', periodStart: known ? year + '-01-01' : '', periodEnd: known ? year + '-12-31' : ''};
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  // A selected answer can reveal another question with its own default value.
  function visibleFields(rule, saved) {
    const period = selectedPeriod();
    const values = {...saved, ...period};
    for (;;) {
      const fields = rule.fields(values);
      const visible = {...period};
      let changed = false;
      for (const field of fields) {
        let value = values[field.id] ?? '';
        if (field.type === 'select' && !field.options.some(option => option.value === value)) {
          value = field.options[0].value;
        }
        visible[field.id] = value;
        if (value !== values[field.id]) {
          values[field.id] = value;
          changed = true;
        }
      }
      if (!changed) return {fields, values: visible};
    }
  }

  function renderFields(fields, values) {
    const existing = new Map(Array.from(fieldsPanel.children, el => [el.dataset.field, el]));
    for (const [i, field] of fields.entries()) {
      let wrapper = existing.get(field.id);
      if (!wrapper) {
        wrapper = element('div', 'deadline-field');
        wrapper.dataset.field = field.id;
        const label = element('label');
        const input = element(field.type === 'select' ? 'select' : 'input');
        input.id = 'deadline-' + field.id;
        label.htmlFor = input.id;
        if (field.type === 'number') { input.type = 'number'; input.min = '0'; input.step = 'any'; }
        if (field.type === 'date') { input.type = 'date'; input.min = '0001-01-01'; input.max = '9999-12-31'; }
        const help = element('small');
        help.id = input.id + '-help';
        wrapper.append(label, input, help);
      }
      existing.delete(field.id);
      const [label, input, help] = wrapper.children;
      label.textContent = field.label;
      help.textContent = field.help || '';
      help.hidden = !field.help;
      if (field.help) input.setAttribute('aria-describedby', help.id);
      else input.removeAttribute('aria-describedby');
      if (field.type === 'select') {
        const options = JSON.stringify(field.options);
        if (input.dataset.options !== options) {
          input.replaceChildren(...field.options.map(option => new Option(option.label, option.value)));
          input.dataset.options = options;
        }
      } else {
        input.placeholder = field.placeholder || '';
      }
      if (input.value !== values[field.id]) input.value = values[field.id];
      if (fieldsPanel.children[i] !== wrapper) fieldsPanel.insertBefore(wrapper, fieldsPanel.children[i] || null);
    }
    for (const wrapper of existing.values()) wrapper.remove();
  }

  function resultRow(row, explainReturnQuestion) {
    const section = element(row.disclosure ? 'details' : 'section', 'deadline-row');
    section.append(element(row.disclosure ? 'summary' : 'h3', '', row.title));
    if (row.value) section.append(element('p', 'deadline-value', row.value));
    if (explainReturnQuestion) {
      section.append(element('p', 'deadline-detail', 'We include this so you know exactly what you’re declaring. A return may ask whether the documentation rules apply to you or whether you filed a separate form.'));
    }
    for (const paragraph of (row.detail || '').split('\n\n').filter(Boolean)) {
      section.append(element('p', 'deadline-detail', paragraph));
    }
    const links = element('ul', 'deadline-sources');
    links.setAttribute('aria-label', row.title + ' sources');
    for (const source of row.sources) {
      const item = element('li');
      const link = element('a', '', source.label);
      link.href = source.url;
      item.append(link);
      links.append(item);
    }
    section.append(links);
    return section;
  }

  function validationMessage() {
    if (calendar.checked && calendarYear.value && !dates.valid(calendarYear.value + '-01-01')) {
      return 'Enter a four-digit calendar year.';
    }
    for (const input of form.querySelectorAll('input:enabled')) {
      if (!input.validity.valid || (input.type === 'date' && input.value && !dates.valid(input.value))) {
        return 'Check the value for ' + input.labels[0].textContent.toLowerCase() + '.';
      }
    }
    return '';
  }

  function render() {
    const rule = rules[country.value];
    document.getElementById('period-fields').hidden = !rule;
    document.getElementById('year-field').hidden = !calendar.checked;
    document.getElementById('end-field').hidden = calendar.checked;
    calendarYear.disabled = !rule || !calendar.checked;
    periodEnd.disabled = !rule || calendar.checked;
    document.getElementById('view-deadlines').hidden = !rule;
    document.getElementById('rule-review').hidden = !rule;
    if (!rule) {
      fieldsPanel.replaceChildren();
      rowsPanel.replaceChildren();
      status.hidden = false;
      status.setAttribute('role', 'status');
      status.textContent = 'Select a jurisdiction to see its documentation rules.';
      return;
    }
    const {fields, values} = visibleFields(rule, answers.get(country.value) || {});
    renderFields(fields, values);
    const error = validationMessage();
    const rows = !error && values.periodEnd ? rule.calculate(values) : [];
    const firstOtherQuestion = rows.findIndex(row => row.otherReturnQuestion);
    rowsPanel.replaceChildren(...rows.map((row, index) => resultRow(row, index === firstOtherQuestion)));
    status.hidden = !error && rows.length > 0;
    status.setAttribute('role', error ? 'alert' : 'status');
    status.textContent = error || (rows.length ? '' : calendar.checked ? 'Enter the calendar year.' : 'Enter the last day of the period.');
    document.getElementById('library-link').href = './library.html?country=' + country.value + '&topic=documentation';
  }

  function update(event) {
    const wrapper = event.target.closest('[data-field]');
    if (wrapper) {
      if (!answers.has(country.value)) answers.set(country.value, {});
      answers.get(country.value)[wrapper.dataset.field] = event.target.value;
    }
    render();
  }

  form.addEventListener('input', event => {
    if (event.target.tagName === 'INPUT') update(event);
  });
  form.addEventListener('change', event => {
    // Inputs already rendered on input. Rendering again on blur can swallow a click on the results.
    if (event.target.tagName !== 'SELECT') return;
    if (event.target === country && location.protocol !== 'file:') {
      const url = new URL(location.href);
      if (country.value) url.searchParams.set('country', country.value);
      else url.searchParams.delete('country');
      history.replaceState(null, '', url);
    }
    update(event);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    document.getElementById('result-title').focus();
    document.getElementById('result-title').scrollIntoView({block: 'start'});
  });
  const requested = new URLSearchParams(location.search).get('country')?.toUpperCase();
  country.value = Object.hasOwn(rules, requested) ? requested : '';
  render();
})();
