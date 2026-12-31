import { type ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "warm" | "onDark";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-pink-500 text-white hover:bg-pink-600 active:bg-pink-700",
  secondary:
    "bg-cream-100 text-berry-900 hover:bg-cream-200",
  outline:
    "border border-cream-400 text-cream-900 hover:border-cream-900",
  ghost:
    "text-cream-700 hover:bg-cream-100",
  warm:
    "bg-pink-500 text-white hover:bg-pink-600 active:bg-pink-700",
  onDark:
    "border border-cream-400 text-white hover:border-white hover:bg-white/10",
};

const sizeStyles: Record<Size, string> = {
  sm: "min-h-11 px-4 py-2 text-[0.95rem]",
  md: "min-h-11 px-5 py-2.5 text-base",
  lg: "min-h-13 px-6 py-3 text-[1.0625rem]",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg font-semibold leading-tight transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500 disabled:opacity-50 disabled:pointer-events-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
export { Button, type ButtonProps };
