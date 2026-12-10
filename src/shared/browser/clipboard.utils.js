/**
 * @fileoverview Shared browser clipboard copy utility with legacy DOM fallback
 * for browsers or iframe contexts where `navigator.clipboard` is restricted.
 */

/**
 * Copies plain text to the system clipboard.
 *
 * @param {string} text
 * @returns {Promise<boolean>} True if clipboard copy succeeded.
 */
export async function copyTextToClipboard(text) {
  if (typeof window === "undefined" || !text) return false;

  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[clipboard] Async clipboard failed, using fallback:", error);
      }
    }
  }

  if (typeof document === "undefined") return false;

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  textArea.style.left = "-9999px";

  document.body.appendChild(textArea);
  textArea.select();
  try {
    return document.execCommand("copy");
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[clipboard] Fallback execCommand copy failed:", error);
    }
    return false;
  } finally {
    document.body.removeChild(textArea);
  }
}
