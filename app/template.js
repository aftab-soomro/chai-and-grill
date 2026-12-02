// A template re-mounts on every navigation (unlike a layout), so each page
// gently fades and slides in when you move around the site.
export default function Template({ children }) {
  return <div className="animate-page-in">{children}</div>;
}
