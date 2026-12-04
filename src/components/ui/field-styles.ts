/** Input / Select / Textarea-ийн хүрээ (components.json → input: border-strong, radius 10, pad 12/14). */
export function fieldBoxClass(error?: string) {
  return `flex w-full items-center gap-2 rounded-md border bg-surface px-3.5 text-sm text-text transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-100 ${
    error ? 'border-danger' : 'border-border-strong'
  }`;
}
