/** Server rendered, zero JS: visibility is driven by a CSS scroll timeline (interactions.css). */
export function BackToTop() {
  return (
    <a href="#top" className="to-top" aria-label="Back to top">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </a>
  );
}
