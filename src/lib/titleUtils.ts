/**
 * Utility functions for cleaning and managing task titles
 * Ensures tags are never embedded in task titles
 */

/**
 * Common tag patterns that might be embedded in titles
 * These will be removed from task titles
 */
const COMMON_TAG_PATTERNS = [
  // Square brackets: [tag], [urgent], [frontend]
  /\[([^\]]+)\]/g,
  
  // Parentheses: (tag), (urgent), (frontend)
  /\(([^)]+)\)/g,
  
  // Hash tags: #tag, #urgent, #frontend
  /#([a-zA-Z0-9_-]+)/g,
  
  // Colon separated: tag:, urgent:, frontend:
  /([a-zA-Z0-9_-]+):\s*/g,
  
  // Common tag keywords at the beginning
  /^(urgent|high|medium|low|frontend|backend|bug|feature|task|todo|fix|update|new|improve|refactor|test|documentation|api|ui|ux|database|security|performance|optimization|maintenance)\s*[-:]\s*/i,
  
  // Common tag keywords at the end
  /\s*[-:]\s*(urgent|high|medium|low|frontend|backend|bug|feature|task|todo|fix|update|new|improve|refactor|test|documentation|api|ui|ux|database|security|performance|optimization|maintenance)$/i
];

/**
 * Common tag words that should be removed if they appear standalone
 */
const STANDALONE_TAG_WORDS = [
  'urgent', 'high', 'medium', 'low', 'priority',
  'frontend', 'backend', 'fullstack',
  'bug', 'bugfix', 'fix', 'feature', 'enhancement',
  'task', 'todo', 'item',
  'update', 'upgrade', 'new', 'improve', 'improvement',
  'refactor', 'refactoring', 'optimization', 'optimize',
  'test', 'testing', 'unit-test', 'integration-test',
  'documentation', 'docs', 'doc',
  'api', 'rest', 'graphql',
  'ui', 'ux', 'design', 'styling', 'css', 'scss',
  'database', 'db', 'sql', 'migration',
  'security', 'auth', 'authentication', 'authorization',
  'performance', 'perf', 'speed', 'optimization',
  'maintenance', 'cleanup', 'clean', 'review'
];

/**
 * Cleans a task title by removing any embedded tags or tag-like patterns
 * @param title The original task title
 * @returns Cleaned title with tags removed
 */
export function cleanTaskTitle(title: string): string {
  if (!title || typeof title !== 'string') {
    return '';
  }

  let cleanedTitle = title.trim();

  // Remove common tag patterns
  COMMON_TAG_PATTERNS.forEach(pattern => {
    cleanedTitle = cleanedTitle.replace(pattern, '');
  });

  // Remove standalone tag words that appear at the beginning or end
  STANDALONE_TAG_WORDS.forEach(tag => {
    // Remove at beginning (case insensitive)
    const beginningPattern = new RegExp(`^${tag}\\s*[-:]\\s*`, 'i');
    cleanedTitle = cleanedTitle.replace(beginningPattern, '');
    
    // Remove at end (case insensitive)
    const endPattern = new RegExp(`\\s*[-:]\\s*${tag}$`, 'i');
    cleanedTitle = cleanedTitle.replace(endPattern, '');
  });

  // Clean up extra whitespace and punctuation
  cleanedTitle = cleanedTitle
    .replace(/\s+/g, ' ') // Multiple spaces to single space
    .replace(/^[-:\s]+/, '') // Remove leading dashes, colons, spaces
    .replace(/[-:\s]+$/, '') // Remove trailing dashes, colons, spaces
    .trim();

  return cleanedTitle;
}

/**
 * Extracts potential tags from a title before cleaning
 * This can be used to suggest tags when cleaning titles
 * @param title The original task title
 * @returns Array of potential tag names
 */
export function extractTagsFromTitle(title: string): string[] {
  if (!title || typeof title !== 'string') {
    return [];
  }

  const tags: string[] = [];

  // Extract tags from square brackets
  const bracketMatches = title.match(/\[([^\]]+)\]/g);
  if (bracketMatches) {
    bracketMatches.forEach(match => {
      const tag = match.replace(/[\[\]]/g, '').trim().toLowerCase();
      if (tag) tags.push(tag);
    });
  }

  // Extract tags from parentheses
  const parenMatches = title.match(/\(([^)]+)\)/g);
  if (parenMatches) {
    parenMatches.forEach(match => {
      const tag = match.replace(/[()]/g, '').trim().toLowerCase();
      if (tag) tags.push(tag);
    });
  }

  // Extract hashtags
  const hashMatches = title.match(/#([a-zA-Z0-9_-]+)/g);
  if (hashMatches) {
    hashMatches.forEach(match => {
      const tag = match.replace('#', '').trim().toLowerCase();
      if (tag) tags.push(tag);
    });
  }

  // Extract standalone tag words
  STANDALONE_TAG_WORDS.forEach(tag => {
    const pattern = new RegExp(`\\b${tag}\\b`, 'i');
    if (pattern.test(title)) {
      tags.push(tag.toLowerCase());
    }
  });

  // Remove duplicates and return
  return [...new Set(tags)];
}

/**
 * Validates that a task title doesn't contain embedded tags
 * @param title The task title to validate
 * @returns Object with validation result and suggestions
 */
export function validateTaskTitle(title: string): {
  isValid: boolean;
  cleanedTitle: string;
  extractedTags: string[];
  warnings: string[];
} {
  const cleanedTitle = cleanTaskTitle(title);
  const extractedTags = extractTagsFromTitle(title);
  
  const warnings: string[] = [];
  
  // Check if title was modified
  if (cleanedTitle !== title.trim()) {
    warnings.push('Title contains embedded tags that have been removed');
  }
  
  // Check if title is too short after cleaning
  if (cleanedTitle.length < 3) {
    warnings.push('Title is too short after removing tags');
  }
  
  // Check for remaining tag-like patterns
  const hasRemainingTags = COMMON_TAG_PATTERNS.some(pattern => pattern.test(cleanedTitle));
  if (hasRemainingTags) {
    warnings.push('Title may still contain tag-like patterns');
  }

  return {
    isValid: warnings.length === 0,
    cleanedTitle,
    extractedTags,
    warnings
  };
}

/**
 * Formats a task title for display, ensuring it's clean and properly formatted
 * @param title The task title to format
 * @returns Formatted title
 */
export function formatTaskTitle(title: string): string {
  const cleaned = cleanTaskTitle(title);
  
  // Capitalize first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
