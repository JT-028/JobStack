export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-soft px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-canvas p-8">
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        <p className="body-sm mt-2 text-ash">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
