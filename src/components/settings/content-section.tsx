import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function ContentSection({
  title,
  description,
  children,
  className,
  /** Wider content (e.g. archived list). Default is form-friendly max-w-2xl. */
  wide = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("flex flex-1 flex-col", className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <Separator className="my-4" />
      <div className={cn("space-y-6 pb-8", wide ? "max-w-3xl" : "max-w-2xl")}>
        {children}
      </div>
    </div>
  );
}
