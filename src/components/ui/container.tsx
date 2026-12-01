import { cn } from "@/lib/utils";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

/** Single source of horizontal rhythm; on lg+ it leaves room for the scroll rail. */
export function Container({ className, children }: ContainerProps) {
  return <div className={cn("mx-auto w-full max-w-7xl px-6 md:px-12 lg:pl-24", className)}>{children}</div>;
}
