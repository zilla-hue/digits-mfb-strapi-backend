// backend/src/api/blog-post/server/content-types/blog-post/index.js

module.exports = {
  /**
   * Lifecycle callbacks for the `blog-post` content type.
   * This hook will auto-inject internal links into the 'content' field
   * based on keywords defined in the 'keywordLinks' repeatable component.
   */
  lifecycles: {
    async beforeCreate(event) {
      await processContentForInternalLinks(event);
    },

    async beforeUpdate(event) {
      await processContentForInternalLinks(event);
    },
  },
};

/**
 * Processes the content field to auto-inject internal links.
 * @param {object} event - The Strapi lifecycle event object.
 */
async function processContentForInternalLinks(event) {
  const { data } = event.params;

  // Ensure 'content' and 'keywordLinks' fields exist and 'keywordLinks' is an array
  if (data.content && data.keywordLinks && Array.isArray(data.keywordLinks)) {
    let processedContent = data.content;

    data.keywordLinks.forEach(link => {
      const keyword = link.keyword;
      const url = link.url;
      // Use the provided label, or fallback to the keyword itself
      const label = link.label || keyword;

      if (keyword && url) {
        // Regex to find the keyword, but specifically avoid matching if it's already
        // inside an <a> tag. This is crucial for preventing duplicate links.
        //
        // Breakdown of the regex:
        // (?:<a[^>]*>.*?<\/a>)  : Non-capturing group for existing <a> tags.
        //                         Matches any <a> tag content.
        // |                     : OR
        // \b(${escapeRegExp(keyword)})\b : Capturing group for the keyword itself,
        //                                   ensuring whole word match (\b) and case-insensitivity (gi flag).
        const regex = new RegExp(`(?:<a[^>]*>.*?<\/a>)|\b(${escapeRegExp(keyword)})\b`, 'gi');

        processedContent = processedContent.replace(regex, (match, p1) => {
          // If p1 (the second capturing group) exists, it means our keyword was matched
          // and it was NOT inside an existing <a> tag.
          if (p1) {
            // Return the keyword wrapped in an anchor tag with the specified URL and class.
            return `<a href="${url}" class="internal-link">${label}</a>`;
          }
          // If p1 did not exist, it means the first non-capturing group matched (an existing <a> tag).
          // In this case, we return the original match to preserve the existing link.
          return match;
        });
      }
    });
    // Update the content field with the processed HTML
    data.content = processedContent;
  }
}

/**
 * Helper function to escape special characters in a string for use in a RegExp.
 * This prevents issues if keywords contain characters like '.', '+', '*', etc.
 * @param {string} string - The string to escape.
 * @returns {string} The escaped string.
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&'); // $& means the matched substring
}