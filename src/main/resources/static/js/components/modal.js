import { showToast } from './toast.js';

export function openDetailModal({ title, loadItems, renderItem, emptyText = 'Kayıt bulunamadı.' }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';

  const heading = document.createElement('h3');
  heading.textContent = title;
  modal.appendChild(heading);

  const body = document.createElement('div');
  body.className = 'detail-list';
  body.innerHTML = '<p class="loading">Yükleniyor...</p>';
  modal.appendChild(body);

  const actions = document.createElement('div');
  actions.className = 'modal-actions';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn--ghost';
  closeBtn.textContent = 'Kapat';
  closeBtn.addEventListener('click', close);
  actions.appendChild(closeBtn);
  modal.appendChild(actions);

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  function close() {
    overlay.remove();
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  loadItems()
    .then((items) => {
      body.innerHTML = '';
      if (items.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'detail-list__empty';
        empty.textContent = emptyText;
        body.appendChild(empty);
        return;
      }
      items.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'detail-list__item';
        row.appendChild(renderItem(item));
        body.appendChild(row);
      });
    })
    .catch((err) => {
      body.innerHTML = '';
      showToast(err.message, 'error');
    });

  return { close };
}

export function openFormModal({ title, fields, initialData = {}, onSubmit }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';

  const heading = document.createElement('h3');
  heading.textContent = title;
  modal.appendChild(heading);

  const form = document.createElement('form');
  form.className = 'modal-form';

  const inputs = {};
  fields.forEach((field) => {
    const label = document.createElement('label');
    label.textContent = field.label;

    let input;
    if (field.type === 'select') {
      input = document.createElement('select');
      field.options.forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.label;
        input.appendChild(option);
      });
    } else {
      input = document.createElement('input');
      input.type = field.type || 'text';
    }
    input.name = field.name;
    input.required = field.required ?? false;
    const initialValue = initialData[field.name];
    if (initialValue !== undefined && initialValue !== null) input.value = initialValue;

    label.appendChild(input);
    form.appendChild(label);
    inputs[field.name] = input;
  });

  const actions = document.createElement('div');
  actions.className = 'modal-actions';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn btn--ghost';
  cancelBtn.textContent = 'İptal';
  cancelBtn.addEventListener('click', close);

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn btn--primary';
  submitBtn.textContent = 'Kaydet';

  actions.append(cancelBtn, submitBtn);
  form.appendChild(actions);
  modal.appendChild(form);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  function close() {
    overlay.remove();
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {};
    fields.forEach((field) => {
      const raw = inputs[field.name].value;
      data[field.name] = field.type === 'number' ? Number(raw) : raw;
    });
    submitBtn.disabled = true;
    try {
      await onSubmit(data);
      close();
    } catch (err) {
      showToast(err.message, 'error');
      submitBtn.disabled = false;
    }
  });

  inputs[fields[0].name]?.focus();
  return { close };
}
