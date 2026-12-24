// Adapted from shadcn/ui, New York button (MIT)
import { cva } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { twMerge as cn } from "tailwind-merge"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50",
  { variants: {
    variant: {
      default: "bg-[#ff6925] text-black hover:bg-[#ff874d]",
      ghost: "text-white hover:bg-white/10",
    },
    size: { default: "min-h-11 px-5", icon: "size-11" },
  }}
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
