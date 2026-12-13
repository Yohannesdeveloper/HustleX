import React, { useEffect, useRef, useState } from "react";
import { Check, Pencil } from "lucide-react";

interface EditableFieldProps {
  children: React.ReactNode;
  darkMode: boolean;
  multiline?: boolean;
  label?: string;
}

/**
 * Wraps an input or textarea in read-only mode until the user clicks the
 * pencil icon button. Clicking the pencil unlocks and focuses the field;
 * blurring the field, pressing Escape, or clicking the button again locks it.
 */
export const EditableField: React.FC<EditableFieldProps> = ({
  children,
  darkMode,
  multiline = false,
  label = "Edit field",
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    const control = wrapperRef.current?.querySelector<
      HTMLInputElement | HTMLTextAreaElement
    >("input, textarea");
    if (!control) return;
    control.focus();
    try {
      const len = control.value?.length ?? 0;
      if (control.type !== "email" && control.type !== "number") {
        control.setSelectionRange(len, len);
      }
    } catch {
      // Some input types do not support setSelectionRange
    }
  }, [isEditing]);

  const handleToggleEdit = () => {
    if (isEditing) {
      const control = wrapperRef.current?.querySelector<
        HTMLInputElement | HTMLTextAreaElement
      >("input, textarea");
      control?.blur();
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  };

  const enhancedChild = React.isValidElement<
    React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>
  >(children)
    ? React.cloneElement(children, {
        readOnly: !isEditing,
        tabIndex: isEditing ? children.props.tabIndex : -1,
        className: `${children.props.className ?? ""} ${
          isEditing ? "cursor-text" : "cursor-default opacity-90"
        }`.trim(),
        onBlur: (
          e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
        ) => {
          children.props.onBlur?.(e);
          setIsEditing(false);
        },
        onKeyDown: (
          e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
        ) => {
          children.props.onKeyDown?.(e);
          if (e.key === "Escape" && isEditing) {
            e.currentTarget.blur();
          }
        },
      })
    : children;

  return (
    <div ref={wrapperRef} className="relative group">
      {enhancedChild}
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleToggleEdit}
        title={isEditing ? "Done editing" : label}
        aria-label={isEditing ? "Done editing" : label}
        aria-pressed={isEditing}
        className={`cursor-pointer absolute right-3 ${
          multiline ? "top-3.5" : "top-1/2 -translate-y-1/2"
        } p-2 rounded-lg transition-all duration-150 ${
          isEditing
            ? darkMode
              ? "text-cyan-300 bg-cyan-500/20 hover:bg-cyan-500/30"
              : "text-cyan-700 bg-cyan-500/15 hover:bg-cyan-500/25"
            : darkMode
              ? "text-cyan-400/70 hover:text-cyan-300 hover:bg-cyan-500/15"
              : "text-cyan-600/70 hover:text-cyan-700 hover:bg-cyan-500/10"
        }`}
      >
        {isEditing ? (
          <Check className="w-4 h-4" />
        ) : (
          <Pencil className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};
