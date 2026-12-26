import Link from "next/link";

/** A link inside or next to text. The main menu and buttons have their own look. */
export function TextLink(
  props: Omit<React.ComponentProps<typeof Link>, "className">,
) {
  return (
    <Link
      {...props}
      className="font-medium text-brand underline decoration-1 underline-offset-4 hover:text-brand-strong hover:decoration-2"
    />
  );
}
