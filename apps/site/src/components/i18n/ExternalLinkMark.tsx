import { ArrowUpRight } from "@phosphor-icons/react";

import type { Localized } from "@/i18n";

/**
 * The marker a link that opens a new window carries: a Phosphor `ArrowUpRight`
 * beside the label and a screen-reader-only phrase, so the icon is not the only
 * signal. Both locales render and `styles/i18n.css` hides the inactive half,
 * which keeps the mark working in server-rendered Astro and in islands alike.
 */
export function ExternalLinkMark({ label }: { label: Localized }) {
  return (
    <>
      <ArrowUpRight aria-hidden className="ml-0.5 inline size-3.5 shrink-0 align-middle" />
      <span className="sr-only">
        <span data-locale-text="ko" lang="ko">
          {label.ko}
        </span>
        <span data-locale-text="en" lang="en">
          {label.en}
        </span>
      </span>
    </>
  );
}
