interface LoaderProps {
  title?: string;
  subtitle?: string;
}

export function Loader({ title = "Loading...", subtitle }: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      {title && <p className="text-lg font-medium">{title}</p>}
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

