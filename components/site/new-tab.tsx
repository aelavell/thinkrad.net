/** Props for a link that opens in a new tab, and the words that say so. */
export const external = { target: "_blank", rel: "noopener noreferrer" } as const;
export const NewTab = () => (
  <>
    <span aria-hidden="true">&nbsp;↗</span>
    <span className="sr-only"> (opens in a new tab)</span>
  </>
);
