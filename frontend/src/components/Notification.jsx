import { useEffect } from "react";

export default function Notification({
  message,
  type,
  onClose,
}) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const styles = {
    success:
      "bg-green-100 border-green-500 text-green-700",
    error:
      "bg-red-100 border-red-500 text-red-700",
    warning:
      "bg-yellow-100 border-yellow-500 text-yellow-700",
  };

  return (
    <div
      className={`mb-4 rounded-lg border px-4 py-3 ${styles[type]}`}
    >
      {message}
    </div>
  );
}