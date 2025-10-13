-- Database script to clean existing task titles by removing embedded tags
-- This script removes common tag patterns from task titles

-- Function to clean task titles (PostgreSQL version)
CREATE OR REPLACE FUNCTION clean_task_title(input_title TEXT)
RETURNS TEXT AS $$
DECLARE
    cleaned_title TEXT;
BEGIN
    -- Start with the original title
    cleaned_title := TRIM(input_title);
    
    -- Remove square brackets and their contents: [tag], [urgent], [frontend]
    cleaned_title := REGEXP_REPLACE(cleaned_title, '\[([^\]]+)\]', '', 'g');
    
    -- Remove parentheses and their contents: (tag), (urgent), (frontend)
    cleaned_title := REGEXP_REPLACE(cleaned_title, '\(([^)]+)\)', '', 'g');
    
    -- Remove hashtags: #tag, #urgent, #frontend
    cleaned_title := REGEXP_REPLACE(cleaned_title, '#([a-zA-Z0-9_-]+)', '', 'g');
    
    -- Remove colon-separated prefixes: tag:, urgent:, frontend:
    cleaned_title := REGEXP_REPLACE(cleaned_title, '([a-zA-Z0-9_-]+):\s*', '', 'g');
    
    -- Remove common tag words at the beginning
    cleaned_title := REGEXP_REPLACE(cleaned_title, 
        '^(urgent|high|medium|low|frontend|backend|bug|feature|task|todo|fix|update|new|improve|refactor|test|documentation|api|ui|ux|database|security|performance|optimization|maintenance)\s*[-:]\s*', 
        '', 'i');
    
    -- Remove common tag words at the end
    cleaned_title := REGEXP_REPLACE(cleaned_title, 
        '\s*[-:]\s*(urgent|high|medium|low|frontend|backend|bug|feature|task|todo|fix|update|new|improve|refactor|test|documentation|api|ui|ux|database|security|performance|optimization|maintenance)$', 
        '', 'i');
    
    -- Clean up extra whitespace
    cleaned_title := REGEXP_REPLACE(cleaned_title, '\s+', ' ', 'g');
    
    -- Remove leading and trailing dashes, colons, spaces
    cleaned_title := TRIM(cleaned_title);
    cleaned_title := REGEXP_REPLACE(cleaned_title, '^[-:\s]+', '');
    cleaned_title := REGEXP_REPLACE(cleaned_title, '[-:\s]+$', '');
    cleaned_title := TRIM(cleaned_title);
    
    RETURN cleaned_title;
END;
$$ LANGUAGE plpgsql;

-- Function to extract tags from title before cleaning
CREATE OR REPLACE FUNCTION extract_tags_from_title(input_title TEXT)
RETURNS TEXT[] AS $$
DECLARE
    extracted_tags TEXT[] := '{}';
    bracket_matches TEXT[];
    paren_matches TEXT[];
    hash_matches TEXT[];
    tag TEXT;
BEGIN
    -- Extract tags from square brackets
    SELECT ARRAY(
        SELECT TRIM(REGEXP_REPLACE(match, '[\[\]]', '', 'g'))
        FROM UNNEST(REGEXP_MATCHES(input_title, '\[([^\]]+)\]', 'g')) AS match
        WHERE TRIM(REGEXP_REPLACE(match, '[\[\]]', '', 'g')) != ''
    ) INTO bracket_matches;
    
    -- Extract tags from parentheses
    SELECT ARRAY(
        SELECT TRIM(REGEXP_REPLACE(match, '[()]', '', 'g'))
        FROM UNNEST(REGEXP_MATCHES(input_title, '\(([^)]+)\)', 'g')) AS match
        WHERE TRIM(REGEXP_REPLACE(match, '[()]', '', 'g')) != ''
    ) INTO paren_matches;
    
    -- Extract hashtags
    SELECT ARRAY(
        SELECT TRIM(REGEXP_REPLACE(match, '#', '', 'g'))
        FROM UNNEST(REGEXP_MATCHES(input_title, '#([a-zA-Z0-9_-]+)', 'g')) AS match
        WHERE TRIM(REGEXP_REPLACE(match, '#', '', 'g')) != ''
    ) INTO hash_matches;
    
    -- Combine all extracted tags
    extracted_tags := array_cat(extracted_tags, bracket_matches);
    extracted_tags := array_cat(extracted_tags, paren_matches);
    extracted_tags := array_cat(extracted_tags, hash_matches);
    
    -- Remove duplicates and convert to lowercase
    SELECT ARRAY(
        SELECT DISTINCT LOWER(tag)
        FROM UNNEST(extracted_tags) AS tag
        WHERE tag != ''
    ) INTO extracted_tags;
    
    RETURN extracted_tags;
END;
$$ LANGUAGE plpgsql;

-- Show tasks that will be affected (before cleaning)
SELECT 
    id,
    title as original_title,
    clean_task_title(title) as cleaned_title,
    extract_tags_from_title(title) as extracted_tags,
    CASE 
        WHEN title != clean_task_title(title) THEN 'WILL BE CHANGED'
        ELSE 'NO CHANGE NEEDED'
    END as change_status
FROM tasks 
WHERE is_active = true
ORDER BY 
    CASE WHEN title != clean_task_title(title) THEN 0 ELSE 1 END,
    created_at DESC;

-- Optional: Create a backup table before making changes
-- CREATE TABLE tasks_backup AS SELECT * FROM tasks;

-- Update task titles to remove embedded tags
UPDATE tasks 
SET 
    title = clean_task_title(title),
    updated_at = CURRENT_TIMESTAMP
WHERE 
    is_active = true 
    AND title != clean_task_title(title);

-- Show the results after cleaning
SELECT 
    'TASKS UPDATED' as status,
    COUNT(*) as count
FROM tasks 
WHERE is_active = true;

-- Show sample of cleaned titles
SELECT 
    id,
    title as cleaned_title,
    created_at
FROM tasks 
WHERE is_active = true
ORDER BY updated_at DESC
LIMIT 10;

-- Clean up the functions (optional - uncomment if you want to remove them after use)
-- DROP FUNCTION IF EXISTS clean_task_title(TEXT);
-- DROP FUNCTION IF EXISTS extract_tags_from_title(TEXT);
