import DOMPurify from 'dompurify';

interface RichTextDisplayProps {
  content: string;
  className?: string;
}

export function RichTextDisplay({ content, className = '' }: RichTextDisplayProps) {
  // Check if content is HTML or plain text
  const isHtml = /<[a-z][\s\S]*>/i.test(content);
  
  if (!isHtml) {
    // Display plain text with preserved line breaks
    return (
      <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`} data-testid="rich-text-content">
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    );
  }
  
  // Sanitize HTML to prevent XSS attacks
  const sanitizedHtml = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'b', 'i', 'u', 'ul', 'ol', 'li', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });
  
  return (
    <div
      className={`prose prose-sm dark:prose-invert max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      data-testid="rich-text-content"
    />
  );
}
