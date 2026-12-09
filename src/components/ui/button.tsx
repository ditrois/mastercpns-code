import { cn } from "@/lib/cn";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export function Button({ variant = "primary", className, ...props }: Props) {
  return (
    <button
      className={cn(
        "rounded-2xl px-6 py-3 font-black uppercase tracking-wide transition",
        "active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-duo-green text-white shadow-[0_4px_0_var(--color-duo-green-dark)]",
        variant === "secondary" &&
          "border-2 border-duo-gray bg-white text-duo-blue shadow-[0_4px_0_var(--color-duo-gray)]",
        variant === "danger" &&
          "bg-duo-red text-white shadow-[0_4px_0_#d33131]",
        className,
      )}
      {...props}
    />
  );
}
