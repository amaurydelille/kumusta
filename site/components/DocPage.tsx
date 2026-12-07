type DocPageProps = {
  eyebrow: string;
  title: string;
  updated?: string;
  children: React.ReactNode;
};

/** Layout for text pages: privacy policy, terms, support. */
export function DocPage({ eyebrow, title, updated, children }: DocPageProps) {
  return (
    <main id="main" className="doc">
      <div className="wrap">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {updated ? <p className="updated">{updated}</p> : null}
        {children}
      </div>
    </main>
  );
}
