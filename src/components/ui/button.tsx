import { LoadingIndicator } from "./loading-indicator";

type ButtonVariant = "primary" | "secondary" | "danger";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-surface hover:bg-brand-strong",
  secondary: "border border-field text-ink hover:bg-sunken",
  /** Only for the last step of a deletion. */
  danger: "bg-danger text-surface hover:opacity-90",
};

/** The look of a button. Use it on a Link that should look like one. */
export function buttonClasses(variant: ButtonVariant = "primary") {
  return `inline-flex min-h-12 items-center justify-center rounded-md px-5 py-2 text-center font-medium transition-colors ${variants[variant]}`;
}

type ButtonProps = Omit<React.ComponentProps<"button">, "className"> & {
  variant?: ButtonVariant;
  isLoading?: boolean;
  /** Replaces the button's text while it is loading, such as "Saving…". */
  loadingText?: string;
};

export function Button({
  variant,
  isLoading = false,
  loadingText = "Please wait…",
  type = "button",
  children,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <>
      {/* aria-disabled instead of disabled: a disabled button loses the keyboard
          focus. Form ignores a second submit while the first one is running. */}
      <button
        {...props}
        type={type}
        aria-disabled={isLoading || undefined}
        onClick={isLoading ? undefined : onClick}
        className={`${buttonClasses(variant)} aria-disabled:cursor-progress aria-disabled:opacity-90`}
      >
        {isLoading ? (
          <LoadingIndicator>{loadingText}</LoadingIndicator>
        ) : (
          children
        )}
      </button>
      {/* Screen readers read this aloud when the text changes. */}
      <span role="status" className="sr-only">
        {isLoading ? loadingText : ""}
      </span>
    </>
  );
}
