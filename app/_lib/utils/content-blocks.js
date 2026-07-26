/**
 * @file Shared helpers for the content-block format used by blogs, roadmaps,
 *   bootcamp lessons and achievement experiences.
 * @module contentBlocks
 *
 * Blocks are stored as a JSON array of `{ id, type, ... }`. Anything that is
 * not a JSON array is treated as legacy plain/rich text — matching how the
 * editors and renderers already parse their own content.
 */

/**
 * Parse stored block content into an array.
 * @param {string|Array|Object|null} content
 * @returns {Array<Object>} blocks (empty when there is no content)
 */
export function parseBlocks(content) {
  if (!content) return [];
  if (Array.isArray(content)) return content;
  if (typeof content === 'object') {
    return content.html ? [{ type: 'richText', content: content.html }] : [];
  }
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Not JSON — legacy plain text.
  }
  return [{ type: 'richText', content: String(content) }];
}

/**
 * Flatten blocks to plain text, for teasers, search indexes and meta tags.
 * Only the text-bearing block types contribute; video/image/practice/exam and
 * other structured blocks have no meaningful prose to extract.
 * @param {string|Array|Object|null} content
 * @returns {string} collapsed, tag-free text
 */
export function blocksToPlainText(content) {
  return parseBlocks(content)
    .map((block) => {
      if (block?.type === 'richText' || block?.type === 'html') {
        return String(block.content ?? '').replace(/<[^>]*>/g, ' ');
      }
      if (block?.type === 'markdown') {
        // Strip the markup that reads as noise in a one-line teaser.
        return String(block.content ?? '')
          .replace(/```[\s\S]*?```/g, ' ')
          .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
          .replace(/[#>*_`~|-]/g, ' ');
      }
      return '';
    })
    .join(' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Short single-line excerpt from blocks, for cards and previews.
 * @param {string|Array|Object|null} content
 * @param {number} [maxLength=200]
 * @returns {string}
 */
export function blocksToExcerpt(content, maxLength = 200) {
  const text = blocksToPlainText(content);
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${clipped.slice(0, lastSpace > 0 ? lastSpace : maxLength)}…`;
}
