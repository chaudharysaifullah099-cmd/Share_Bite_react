function FormField({ label, id, type = 'text', value, onChange, placeholder, error, as = 'input', options = [], rows = 4, required = false, name }) {
  const sharedProps = {
    id,
    name: name || id,
    className: as === 'select' ? 'form-select' : 'form-control',
    value,
    onChange,
    placeholder,
    required,
  }
  if (as !== 'select' && as !== 'textarea') sharedProps.type = type
  if (as === 'textarea') sharedProps.rows = rows

  return (
    <div className="mb-3">
      {label ? <label htmlFor={id} className="form-label">{label}</label> : null}
      {as === 'select' ? (
        <select {...sharedProps}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea {...sharedProps} />
      ) : (
        <input {...sharedProps} />
      )}
      {error ? <div className="input-error">{error}</div> : null}
    </div>
  )
}

export default FormField
