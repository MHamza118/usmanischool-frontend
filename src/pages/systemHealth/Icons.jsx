export function ShieldIcon({ ok, pending = false }) {
  return (
    <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
      <path
        d="M12 2l9 3.5v7c0 6-4 9.5-9 11-5-1.5-9-5-9-11v-7z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {pending ? (
        <>
          <circle
            cx="12"
            cy="12.5"
            r="4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M12 10v3l2 1.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <path
          d={ok ? "M8 13l3 3 5-6" : "M12 8v5M12 16.5v.5"}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function HelpIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 38 38" aria-hidden="true">
      <circle cx="19" cy="19" r="16" fill="currentColor" stroke="#3d7bd6" strokeWidth="3" />
      <path
        d="M14 15a5 5 0 1 1 7 4.5c-1.5.7-2 1.5-2 3v1"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="19" cy="28" r="1.8" fill="#ffffff" />
    </svg>
  );
}
