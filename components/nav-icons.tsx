const paths: Record<string, string> = {
  manual:
    '<path d="M8 13.5V6a1.5 1.5 0 0 1 3 0v5.5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v5M17 10a1.5 1.5 0 0 1 3 0v4.5a6.5 6.5 0 0 1-6.5 6.5h-1.3a6 6 0 0 1-4.7-2.3l-3-3.8a1.6 1.6 0 0 1 2.4-2.1L8 14"/>',
  needling:
    '<path d="M3.5 20.5 12 12M12 12l1.8 1.8 5.4-5.4-1.8-1.8L12 12zM18.3 5.7l2.2-2.2M15.6 9.6l-1.2-1.2"/><path d="M6.5 12.5c-1-1-1.3-2.4-.7-3.6M9.4 15.4c1 1 2.4 1.3 3.6.7" opacity=".55"/>',
  exercise: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  sc: '<path d="M9.3 9.2V7.6a2.7 2.7 0 0 1 5.4 0v1.6"/><circle cx="12" cy="14.6" r="6"/><path d="M10 14.6h4" opacity=".55"/>',
  postop:
    '<path d="M4.1 15.4 15.4 4.1a3 3 0 0 1 4.2 0l.3.3a3 3 0 0 1 0 4.2L8.6 19.9a3 3 0 0 1-4.2 0l-.3-.3a3 3 0 0 1 0-4.2z"/><path d="M10.6 12h.01M12 10.6h.01M13.4 12h.01M12 13.4h.01" stroke-width="2.4"/>',
  laser:
    '<path d="M9 2.8h6v5.4H9zM10.6 8.2 8 20.5M13.4 8.2 16 20.5"/><path d="M12 11.5v1.6M12 16v1.6" opacity=".6"/>',
  shock: '<path d="M2.8 12h3.1l2-5 3.2 10 3-12.5 3 10 1.8-2.5h2.3"/>',
  insoles:
    '<path d="M9.3 2.8c-2.7 0-4.3 2.7-4.3 6.3 0 2.6 1.1 4.2 1.5 6.2.5 2.2-.1 5.9 3.4 5.9 3.6 0 3.6-2.9 3.4-5.3-.2-2.1-1-3.3-.9-6 .2-3.2.4-7.1-3.1-7.1z"/><path d="M16.5 7.5h4M16.5 12h4M16.5 16.5h4" opacity=".6"/>',
  home: '<path d="M3.5 11 12 4.2l8.5 6.8M5.8 9.6V20h12.4V9.6"/><path d="M12 11.8v5.4M9.3 14.5h5.4"/>',
  back: '<path d="M12 3v18"/><path d="M9 5.5h6M8.5 9h7M8.5 12.5h7M9 16h6M9.5 19.5h5"/>',
  neck: '<circle cx="12" cy="6" r="3"/><path d="M10.5 9v3.5M13.5 9v3.5M5 20c0-4 3-7 7-7s7 3 7 7"/>',
  sciatica:
    '<path d="M9 3c0 4 1 6 1 9s-2 5-2 9M15 3c0 4-1 6-1 9"/><path d="M10 12c1 2 1.5 4 1 9" stroke-dasharray="2 2.2"/>',
  disc: '<rect x="6" y="3.5" width="12" height="4.5" rx="2"/><rect x="6" y="16" width="12" height="4.5" rx="2"/><path d="M6.5 12h11"/><path d="M17.5 12c1.6 0 2.5-.6 2.5-1"/>',
  shoulder: '<circle cx="8" cy="6" r="2.6"/><path d="M4 21v-7a4 4 0 0 1 4-4h3l6 3.5M17 13.5l3 4"/>',
  knee: '<path d="M9 3v7.5a3 3 0 0 0 1 2.2L12 14.5M15 21v-6.5"/><circle cx="12.5" cy="13" r="2.5"/>',
  rsi: '<path d="M6 21v-6l-2-4 3-1 2 3V5a1.5 1.5 0 0 1 3 0v6h1a5 5 0 0 1 5 5v5"/>',
  ankle: '<path d="M10 3v10l-5 4v3h14v-2l-5-2V3"/>',
  run: '<circle cx="15" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v4M6 11l4-3h4l2 4 3 1M11 15l1.5-7"/>',
  gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
};

export function NavLineIcon({ name, className = "nd-svg" }: { name: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: paths[name] || paths.back }}
    />
  );
}

export function ChevronIcon({ className = "nd-ch" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m6 9 6 6 6-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MenuIcon({ className = "ico" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
