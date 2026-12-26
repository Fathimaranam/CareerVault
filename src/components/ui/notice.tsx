type NoticeTone = "error" | "success" | "info";

// role="alert" is read aloud at once. role="status" waits for a pause.
const tones: Record<
  NoticeTone,
  { box: string; mark: string; role?: "alert" | "status"; path: string }
> = {
  error: {
    box: "bg-danger-soft",
    mark: "text-danger",
    role: "alert",
    path: "M10.3 2.8C9.8 6 10.2 8.6 9.9 11.6M9.9 16.6l.2.3",
  },
  success: {
    box: "bg-brand-soft",
    mark: "text-brand",
    role: "status",
    path: "M3 10.8c1.9 1.3 3.2 2.9 4.5 5C9.7 11 12.6 7 17.3 3.6",
  },
  info: {
    box: "bg-accent-soft",
    mark: "text-accent",
    path: "M10.1 3.2l-.1.3M9.9 8.3c.4 2.9-.1 5.6.2 8.7",
  },
};

/** A message about a whole form or page. Messages about one input belong to it. */
export function Notice({
  tone,
  children,
}: {
  tone: NoticeTone;
  children: React.ReactNode;
}) {
  const { box, mark, role, path } = tones[tone];

  return (
    <div role={role} className={`flex gap-3 rounded-md px-4 py-3.5 ${box}`}>
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={`mt-0.5 size-5 shrink-0 ${mark}`}
      >
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </div>
  );
}
