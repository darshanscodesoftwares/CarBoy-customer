/**
 * InputWithClear - Reusable input with clear button
 * Shows "×" button when field has value
 * Clears value on click without affecting other state
 */

export default function InputWithClear({
  id,
  type = "text",
  value,
  onChange,
  onClear,
  placeholder,
  required,
  disabled,
}) {
  const hasValue = value && value.trim().length > 0;

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onClear) {
      onClear();
    }
  };

  return (
    <div className="input-wrapper">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className="input-with-clear"
      />
      {hasValue && !disabled && (
        <button
          type="button"
          className="input-clear-btn"
          onClick={handleClear}
          aria-label={`Clear ${placeholder || 'input'}`}
          tabIndex="-1"
        >
          ×
        </button>
      )}
    </div>
  );
}
