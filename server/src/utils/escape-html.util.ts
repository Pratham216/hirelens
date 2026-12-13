const HTML_ESCAPE_REGEX = /[&<>"']/g;
const EMAIL_HTTPS_HREF_REGEX = /^https?:\/\//i;
const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeEmailHtml(value: string | null): string {
  if (!value) {
    return "";
  }
  return value.replace(HTML_ESCAPE_REGEX, (char) => HTML_ESCAPES[char] ?? char);
}

export function escapeEmailHref(value: string): string {
  const trimmed = value.trim();
  if (!EMAIL_HTTPS_HREF_REGEX.test(trimmed)) {
    return "#";
  }
  return escapeEmailHtml(trimmed);
}
