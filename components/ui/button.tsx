import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  // DESIGN.md: every button is a pill (9999px), button-md 16px/400, padding >= 8px 16px
  "group/button inline-flex shrink-0 items-center justify-center rounded-full cursor-pointer border border-transparent bg-clip-padding font-sans text-base leading-none font-normal whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-action/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // button-primary-pill (pressed: primary-press)
        default: "bg-action text-inverse hover:bg-primary-deep active:bg-primary-press",
        // white pill on dark / mesh surfaces
        inverse: "bg-surface text-action hover:bg-canvas-soft",
        // outline on brand-dark surfaces
        "outline-inverse": "border-inverse/60 bg-transparent text-inverse hover:bg-inverse/10",
        // button-on-dark
        dark: "bg-brand-dark text-inverse hover:bg-primary-press",
        // button-secondary: white, indigo text, 1px indigo border
        outline:
          "border-action bg-surface text-action hover:bg-canvas-soft aria-expanded:bg-canvas-soft",
        secondary:
          "border-action bg-surface text-action hover:bg-canvas-soft aria-expanded:bg-canvas-soft",
        ghost:
          "text-ink hover:bg-canvas-soft aria-expanded:bg-canvas-soft",
        destructive:
          "border-ruby bg-surface text-ruby hover:bg-canvas-soft",
        // link-on-light
        link: "rounded-none px-0 text-action hover:text-primary-press",
      },
      size: {
        default:
          "h-10 gap-2 px-4 py-2 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-8 gap-1 px-4 text-sm [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-5 text-base",
        icon: "size-10",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
