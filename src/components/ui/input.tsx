import { cn } from "@/lib/cn";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function Input({ label, id, className, ...props }: Props) {
  return (
    <label className="flex flex-col gap-1 text-left" htmlFor={id}>
      <span className="text-sm font-bold text-duo-muted">{label}</span>
      <input
        id={id}
        className={cn(
          "rounded-2xl border-2 border-duo-gray bg-white px-4 py-3",
          "font-semibold outline-none transition focus:border-duo-blue",
          className,
        )}
        {...props}
      />
    </label>
  );
}
