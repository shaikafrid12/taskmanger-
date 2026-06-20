import React from 'react';

/**
 * Reusable input component with a leading icon.
 * Props:
 *  - icon: React component (e.g., Lucide icon) to render.
 *  - type: input type (text, email, password, etc.)
 *  - placeholder: placeholder text
 *  - value: controlled value
 *  - onChange: change handler
 *  - disabled: boolean
 *  - className: additional classes to merge
 *  - ...rest: any other input attributes
 */
const InputWithIcon = ({
  icon: Icon,
  type = 'text',
  placeholder = '',
  value,
  onChange,
  disabled = false,
  className = '',
  ...rest
}) => {
  const baseClasses =
    'w-full pl-11 neon-input neon-input-icon text-sm bg-slate-100/30 dark:bg-slate-900/30';
  const disabledClasses = disabled
    ? ' cursor-not-allowed opacity-70'
    : '';
  return (
    <div className="relative flex items-center">
      {Icon && (
        <span className="absolute left-4 text-slate-400 dark:text-slate-500 pointer-events-none flex items-center h-full">
          <Icon size={16} />
        </span>
      )}
      <input
        type={type}
        placeholder={placeholder}
        className={`${baseClasses}${disabledClasses} ${className}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...rest}
      />
    </div>
  );
};

export default InputWithIcon;
