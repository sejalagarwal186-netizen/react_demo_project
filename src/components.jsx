// Small presentational pieces shared by both apps.

export function PageHead({ title, subtitle, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function EmptyState({ icon, title, text, children }) {
  return (
    <div className="empty">
      <span className="empty__icon">{icon}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
