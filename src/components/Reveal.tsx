"use client";

import type { ElementType } from "react";

type RevealProps = {
  children: React.ReactNode;
  as?: ElementType;
  className?: string;
  id?: string;
  delay?: number;
  y?: number;
  "aria-hidden"?: boolean;
};

export function Reveal({
  children,
  as: Tag = "div",
  className,
  id,
  y = 32,
  "aria-hidden": ariaHidden,
}: RevealProps) {
  return (
    <Tag
      id={id}
      className={className}
      aria-hidden={ariaHidden}
      data-reveal=""
      data-reveal-y={y}
    >
      {children}
    </Tag>
  );
}
