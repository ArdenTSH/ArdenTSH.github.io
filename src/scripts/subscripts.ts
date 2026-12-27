// The text face draws the ready-made subscript digits on the line, so C₂₀ would read as "C20".
// This turns them into real subscripts. Used while the pages are built, not in the browser.
export const withSubscripts = (html: string) =>
  html.replace(/(?<=[A-Z)])[₀-₉]+/g, (digits) => `<sub>${[...digits].map((d) => d.codePointAt(0)! - 0x2080).join("")}</sub>`);
