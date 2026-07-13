export function Table({ columns, rows, actions, emptyText = 'Kayıt bulunamadı.' }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.label}</th>
          ))}
          {actions && <th className="align-right">Aksiyon</th>}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td className="data-table__empty" colSpan={columns.length + (actions ? 1 : 0)}>
              {emptyText}
            </td>
          </tr>
        )}
        {rows.map((row, i) => (
          <tr key={row.id ?? i}>
            {columns.map((col) => (
              <td key={col.key} className={col.muted ? 'muted' : undefined}>
                {col.render ? col.render(row) : row[col.key] ?? ''}
              </td>
            ))}
            {actions && (
              <td className="actions">
                {actions
                  .filter((a) => !a.show || a.show(row))
                  .map((a) => (
                    <button
                      key={a.label}
                      type="button"
                      className={a.className || 'btn--link'}
                      onClick={() => a.onClick(row)}
                    >
                      {a.label}
                    </button>
                  ))}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
