interface Flash {
  text: string
  /** Page the message belongs to; it disappears when the visitor leaves that page. */
  path: string
}

/** One-shot message shown at the top of a page after an action (e.g. "Article deleted"). */
export function useFlash() {
  const flash = useState<Flash | null>('flash', () => null)
  return {
    flash: readonly(flash),
    show(text: string, path: string) {
      flash.value = { text, path }
    },
    clear() {
      flash.value = null
    },
  }
}
