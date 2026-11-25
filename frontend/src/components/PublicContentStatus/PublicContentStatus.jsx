export default function PublicContentStatus({ loading, error }) {
  if (loading) return <p role="status">Loading content…</p>;
  if (error) return <p role="alert">Could not load content: {error}</p>;
  return null;
}
