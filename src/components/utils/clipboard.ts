/**
 * Copy text to clipboard. Works across all major browsers including Edge and Windows
 * where the Clipboard API may be restricted or fail. Uses execCommand fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return false;

  // 1) Try modern Clipboard API first (works in secure context: HTTPS, localhost)
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(trimmed);
      return true;
    } catch {
      // Fall through to execCommand fallback (e.g. Edge/Windows, or permission denied)
    }
  }

  // 2) Fallback: textarea + execCommand (reliable in Edge, IE, and when clipboard API fails)
  try {
    const textarea = document.createElement("textarea");
    textarea.value = trimmed;
    textarea.setAttribute("readonly", "");
    // Keep in layout but invisible and non-interactive (works better in Edge than off-screen in some cases)
    textarea.style.position = "fixed";
    textarea.style.left = "0";
    textarea.style.top = "0";
    textarea.style.width = "2em";
    textarea.style.height = "2em";
    textarea.style.padding = "0";
    textarea.style.border = "none";
    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.background = "transparent";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    textarea.style.zIndex = "-1";
    textarea.setAttribute("aria-hidden", "true");
    textarea.tabIndex = -1;

    document.body.appendChild(textarea);

    // select() can be unreliable in Edge; setSelectionRange is more consistent
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, trimmed.length);

    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch (err) {
    console.error("Clipboard fallback failed:", err);
    return false;
  }
}

/**
 * Read text from clipboard with error handling
 */
export async function readFromClipboard(): Promise<string | null> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
    try {
      return await navigator.clipboard.readText();
    } catch (err) {
      console.warn("Failed to read from clipboard:", err);
      return null;
    }
  }
  return null;
}
