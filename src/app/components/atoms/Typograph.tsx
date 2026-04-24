// components/Typography.tsx
import { tv, type VariantProps } from "tailwind-variants";
import clsx from "clsx";
import React from "react";

const text = tv({
  variants: {
    fontWeight: {
      thin: "font-thin font-poppins",
      regular: "font-normal font-poppins",
      medium: "font-medium font-poppins",
      "semi-bold": "font-semibold font-poppins",
      bold: "font-bold font-poppins",
    },
  },
  defaultVariants: {
    fontWeight: "regular",
  },
});

export type TypographyProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof text> & {
    as?: React.ElementType;
  };

export default function Typography({
  fontWeight,
  className,
  as: Component = "p",
  ...rest
}: TypographyProps) {
  const Comp = Component as React.ElementType;
  return <Comp className={clsx(text({ fontWeight }), className)} {...rest} />;
}

export function SectionTitle(props: TypographyProps) {
  return (
    <Typography
      as="h2"
      fontWeight="bold"
      className={clsx("text-2xl", props.className)}
      {...props}
    />
  );
}

export function PageTitle(props: TypographyProps) {
  return (
    <Typography
      as="h1"
      fontWeight="bold"
      className={clsx("text-3xl tracking-tight", props.className)}
      {...props}
    />
  );
}

export function SectionSubtitle(props: TypographyProps) {
  return (
    <Typography
      as="h3"
      fontWeight="medium"
      className={clsx("text-xl text-gray-600", props.className)}
      {...props}
    />
  );
}

export function Paragraph(props: TypographyProps) {
  return (
    <Typography
      as="p"
      fontWeight="regular"
      className={clsx(
        "text-base leading-relaxed text-[#4c4c4c]",
        props.className,
      )}
      {...props}
    />
  );
}

export function Label(props: TypographyProps) {
  return (
    <Typography
      as="label"
      fontWeight="medium"
      className={clsx("text-sm text-black", props.className)}
      {...props}
    />
  );
}

export function ErrorLabel(props: TypographyProps) {
  return (
    <Typography
      as="span"
      fontWeight="bold"
      className={clsx("text-sm text-red-500", props.className)}
      {...props}
    />
  );
}

export function Caption(props: TypographyProps) {
  return (
    <Typography
      as="span"
      fontWeight="thin"
      className={clsx("text-xs text-gray-500", props.className)}
      {...props}
    />
  );
}
