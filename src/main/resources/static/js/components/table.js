export function renderTable({ columns, rows, actions, emptyText = 'Kayıt bulunamadı.' }) {
  const table = document.createElement('table');
  table.className = 'data-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  columns.forEach((col) => {
    const th = document.createElement('th');
    th.textContent = col.label;
    headRow.appendChild(th);
  });
  if (actions) {
    const th = document.createElement('th');
    th.className = 'align-right';
    th.textContent = 'Aksiyon';
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');

  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = columns.length + (actions ? 1 : 0);
    td.className = 'data-table__empty';
    td.textContent = emptyText;
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  rows.forEach((row) => {
    const tr = document.createElement('tr');
    columns.forEach((col) => {
      const td = document.createElement('td');
      if (col.muted) td.classList.add('muted');
      if (col.render) {
        const rendered = col.render(row);
        if (rendered instanceof Node) td.appendChild(rendered);
        else td.textContent = rendered ?? '';
      } else {
        td.textContent = row[col.key] ?? '';
      }
      tr.appendChild(td);
    });
    if (actions) {
      const td = document.createElement('td');
      td.className = 'actions';
      actions.forEach((action) => {
        if (action.show && !action.show(row)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = action.className || 'btn--link';
        btn.textContent = action.label;
        btn.addEventListener('click', () => action.onClick(row));
        td.appendChild(btn);
      });
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  return table;
}
