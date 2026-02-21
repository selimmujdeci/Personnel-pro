import React, { ReactNode } from 'react';
import './Form.css';

interface FormField {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  error?: string;
  options?: { value: string | number; label: string }[];
}

interface FormProps {
  fields: FormField[];
  onSubmit: (e: React.FormEvent) => void;
  submitText?: string;
  isLoading?: boolean;
  children?: ReactNode;
}

export const Form: React.FC<FormProps> = ({ fields, onSubmit, submitText = 'Submit', isLoading = false, children }) => {
  return (
    <form onSubmit={onSubmit} className="form">
      {fields.map((field) => (
        <div key={field.name} className="form-group">
          <label htmlFor={field.name} className="form-label">
            {field.label}
            {field.required && <span className="required">*</span>}
          </label>
          {field.options ? (
            <select
              id={field.name}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              className={`form-input ${field.error ? 'error' : ''}`}
              required={field.required}
            >
              <option value="">Select {field.label}</option>
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              id={field.name}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              placeholder={field.placeholder}
              className={`form-input ${field.error ? 'error' : ''}`}
              required={field.required}
              rows={4}
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.type || 'text'}
              value={field.value}
              onChange={field.onChange}
              placeholder={field.placeholder}
              className={`form-input ${field.error ? 'error' : ''}`}
              required={field.required}
            />
          )}
          {field.error && <span className="form-error">{field.error}</span>}
        </div>
      ))}
      {children}
      <button type="submit" className="btn btn-primary" disabled={isLoading}>
        {isLoading ? 'Loading...' : submitText}
      </button>
    </form>
  );
};
