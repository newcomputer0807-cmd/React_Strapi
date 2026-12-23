import type { AuthLayoutProps } from '../types';

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <aside className="campus-cover">
          <div className="brand"><img src="/favicon.svg" alt="" />Campus portal</div>
          <div className="cover-title">Student<br /><em>Management</em></div>
          <div className="campus-print" aria-hidden="true" />
        </aside>
        <section className="auth-fields" aria-labelledby="auth-title">
          <div>
            <h1 id="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
