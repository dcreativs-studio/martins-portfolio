export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-14 pb-12 sm:pt-20 sm:pb-16">
      <h1 className="display max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
      {children && <p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">{children}</p>}
    </div>
  );
}
