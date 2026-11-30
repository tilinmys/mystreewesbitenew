"use client";

export function CookiePreferencesButton({
  className,
  label = "Cookie preferences",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.dispatchEvent(new Event("mystree-open-consent"));
      }}
    >
      {label}
    </button>
  );
}
