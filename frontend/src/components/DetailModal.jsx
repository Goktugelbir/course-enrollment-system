import { useEffect, useState } from 'react';
import { useToast } from './ToastContext.jsx';

export function DetailModal({ title, loadItems, renderItem, emptyText = 'Kayıt bulunamadı.', onClose }) {
  const [items, setItems] = useState(null);
  const showToast = useToast();

  useEffect(() => {
    let cancelled = false;
    loadItems()
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err.message, 'error');
          setItems([]);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <h3>{title}</h3>
        <div className="detail-list">
          {items === null && <p className="loading">Yükleniyor...</p>}
          {items !== null && items.length === 0 && (
            <p className="detail-list__empty">{emptyText}</p>
          )}
          {items !== null && items.map((item, i) => (
            <div key={item.id ?? i} className="detail-list__item">
              {renderItem(item)}
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Kapat</button>
        </div>
      </div>
    </div>
  );
}
