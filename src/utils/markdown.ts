import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'

/** Render CMS rich-text (Markdown) to sanitized HTML. */
export const renderMarkdown = (source: string): string =>
  sanitizeHtml(marked.parse(source, { async: false }) as string, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['h2', 'h3', 'h4']),
  })
