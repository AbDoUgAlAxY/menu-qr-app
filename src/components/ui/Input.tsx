import type { ChangeEventHandler, HTMLInputTypeAttribute } from "react";

interface InputProps {
  label: string;
  type: HTMLInputTypeAttribute;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  error?: string;
  placeholder?: string;
}

function getInputId(label: string): string {
  return `input-${label
    .toLocaleLowerCase("fr-FR")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

export default function Input({
  label,
  type,
  value,
  onChange,
  error,
  placeholder,
}: InputProps) {
  const inputId = getInputId(label);
  const errorId = `${inputId}-error`;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-[#4A3F35]">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-[#2B2118] shadow-sm outline-none transition placeholder:text-[#B3A392] focus:ring-2 ${
          error
            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
            : "border-[#E4D8C8] focus:border-[#E07A5F] focus:ring-[#E07A5F]/20"
        }`}
      />
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
