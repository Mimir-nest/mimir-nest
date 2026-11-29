"use client";

// First tab stop on every page. Pages render their own <main>, so this finds it instead of relying on an id.
export default function SkipLink() {
  const skip = (e) => {
    const main = document.querySelector("main");
    if (!main) return;
    e.preventDefault();
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  };
  return (
    <a
      href="#main"
      onClick={skip}
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:border-2 focus:border-pop focus:bg-sun focus:px-4 focus:py-2 focus:font-semibold focus:text-fg"
    >
      Skip to content
    </a>
  );
}
