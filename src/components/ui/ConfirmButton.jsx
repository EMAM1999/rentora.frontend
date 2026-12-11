import React, { useEffect, useRef, useState } from 'react';
import { FaCheck } from 'react-icons/fa';

/**
 * Two-step confirm button. First click switches to "Sure?", second click fires.
 * Reverts after 3 seconds or on mouse-leave.
 */
export default function ConfirmButton({
  onConfirm,
  children,
  confirmLabel = 'Sure?',
  className = 'btn btn-secondary',
  pendingClassName = 'btn btn-confirm-pending',
  disabled = false,
  title,
}) {
  const [pending, setPending] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!pending) return undefined;
    timerRef.current = setTimeout(() => setPending(false), 3000);
    return () => clearTimeout(timerRef.current);
  }, [pending]);

  const handleClick = () => {
    if (disabled) return;
    if (!pending) {
      setPending(true);
      return;
    }
    clearTimeout(timerRef.current);
    setPending(false);
    onConfirm?.();
  };

  return (
    <button
      type="button"
      className={pending ? pendingClassName : className}
      onClick={handleClick}
      onBlur={() => setPending(false)}
      disabled={disabled}
      title={title}
      aria-label={title}
    >
      {pending ? <><FaCheck /> {confirmLabel}</> : children}
    </button>
  );
}