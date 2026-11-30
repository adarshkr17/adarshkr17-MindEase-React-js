export default function RouteLoading({ auth = false }) {
  if (auth) return <main className="auth-page"><div className="auth-shell"><section className="auth-card"><p className="workspace-kicker">YOUR WELLNESS SPACE</p><h1>Loading securely...</h1></section></div></main>;
  return <main className="workspace-page"><div className="workspace-content"><div className="workspace-card"><p className="empty-copy">Loading your private wellness space...</p></div></div></main>;
}
