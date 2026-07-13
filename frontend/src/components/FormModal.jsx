import { useEffect, useRef, useState } from 'react';
import { useToast } from './ToastContext.jsx';

export function FormModal({ title, fields, initialData = {}, onSubmit, onClose }) {
  const [values, setValues] = useState(() => {
    const init = {};
    fields.forEach((f) => {
      init[f.name] = initialData[f.name] ?? '';
    });
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const firstInputRef = useRef(null);
  const showToast = useToast();

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  function handleChange(name, raw) {
    setValues((v) => ({ ...v, [name]: raw }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const data = {};
    fields.forEach((f) => {
      const raw = values[f.name];
      data[f.name] = f.type === 'number' ? Number(raw) : raw;
    });
    setSubmitting(true);
    try {
      await onSubmit(data);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <h3>{title}</h3>
        <form className="modal-form" onSubmit={handleSubmit}>
          {fields.map((field, i) => (
            <label key={field.name}>
              {field.label}
              {field.type === 'select' ? (
                <select
                  ref={i === 0 ? firstInputRef : undefined}
                  required={field.required ?? false}
                  value={values[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                >
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  ref={i === 0 ? firstInputRef : undefined}
                  type={field.type || 'text'}
                  required={field.required ?? false}
                  value={values[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              )}
            </label>
          ))}
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>İptal</button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>Kaydet</button>
          </div>
        </form>
      </div>
    </div>
  );
}
