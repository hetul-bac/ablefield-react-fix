import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "./ui/button";

interface CodeBlockProps {
  code: string;
  language: "html" | "css" | "javascript";
  filename?: string;
  showLineNumbers?: boolean;
}

export function CodeBlock({ 
  code, 
  language, 
  filename = `example.${language === 'css' ? 'css' : language === 'javascript' ? 'js' : 'html'}`,
  showLineNumbers = true 
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = code;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      textArea.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      textArea.remove();
    }
  };

  // Simple syntax highlighting - tokenize the code
  const highlightCode = (code: string, lang: string) => {
    const lines = code.split('\n');
    
    return lines.map((line, lineIndex) => {
      let tokens: Array<{ type: string; value: string }> = [];
      
      if (lang === 'html') {
        // HTML syntax highlighting
        const htmlRegex = /(<\/?[a-zA-Z][a-zA-Z0-9]*)|(\s+[a-zA-Z-]+(?:=["]?[^"]*["]?)?)|({[^}]*})|([^<>{]+)/g;
        let match;
        
        while ((match = htmlRegex.exec(line)) !== null) {
          const [fullMatch] = match;
          
          if (fullMatch.startsWith('</')) {
            tokens.push({ type: 'tag', value: fullMatch });
          } else if (fullMatch.startsWith('<')) {
            tokens.push({ type: 'tag', value: fullMatch });
          } else if (fullMatch.includes('=')) {
            const [attr, ...valueParts] = fullMatch.split('=');
            tokens.push({ type: 'attribute', value: attr });
            if (valueParts.length > 0) {
              tokens.push({ type: 'text', value: '=' });
              tokens.push({ type: 'string', value: valueParts.join('=') });
            }
          } else if (fullMatch.startsWith('{')) {
            tokens.push({ type: 'interpolation', value: fullMatch });
          } else {
            tokens.push({ type: 'text', value: fullMatch });
          }
        }
      } else if (lang === 'css') {
        // CSS syntax highlighting
        const cssRegex = /([\w-]+)(\s*:\s*)([^;]+)(;?)/g;
        let match;
        let lastIndex = 0;
        
        while ((match = cssRegex.exec(line)) !== null) {
          if (match.index > lastIndex) {
            tokens.push({ type: 'text', value: line.substring(lastIndex, match.index) });
          }
          
          tokens.push({ type: 'property', value: match[1] });
          tokens.push({ type: 'text', value: match[2] });
          tokens.push({ type: 'value', value: match[3] });
          tokens.push({ type: 'text', value: match[4] });
          
          lastIndex = match.index + match[0].length;
        }
        
        if (lastIndex < line.length) {
          tokens.push({ type: 'text', value: line.substring(lastIndex) });
        }
      } else if (lang === 'javascript') {
        // JavaScript syntax highlighting
        const keywords = ['function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from'];
        const jsRegex = /(\b(?:function|return|const|let|var|if|else|for|while|class|import|export|from)\b)|(\([^)]*\))|({|})|("[^"]*")|('[^']*')|([a-zA-Z_$][a-zA-Z0-9_$]*)|([^a-zA-Z0-9_$\s]+)/g;
        let match;
        
        while ((match = jsRegex.exec(line)) !== null) {
          const [fullMatch] = match;
          
          if (keywords.includes(fullMatch)) {
            tokens.push({ type: 'keyword', value: fullMatch });
          } else if (fullMatch.startsWith('"') || fullMatch.startsWith("'")) {
            tokens.push({ type: 'string', value: fullMatch });
          } else if (fullMatch === '(' || fullMatch === ')') {
            tokens.push({ type: 'text', value: fullMatch });
          } else if (fullMatch === '{' || fullMatch === '}') {
            tokens.push({ type: 'text', value: fullMatch });
          } else if (/^[a-zA-Z_$]/.test(fullMatch)) {
            tokens.push({ type: 'identifier', value: fullMatch });
          } else {
            tokens.push({ type: 'text', value: fullMatch });
          }
        }
      }
      
      return { lineNumber: lineIndex + 1, tokens };
    });
  };

  const highlightedLines = highlightCode(code, language);

  const getTokenColor = (type: string) => {
    switch (type) {
      case 'keyword':
        return 'text-purple-600 dark:text-purple-400';
      case 'tag':
        return 'text-green-600 dark:text-green-400';
      case 'attribute':
        return 'text-blue-600 dark:text-blue-400';
      case 'string':
        return 'text-orange-600 dark:text-orange-400';
      case 'property':
        return 'text-blue-600 dark:text-blue-400';
      case 'value':
        return 'text-orange-600 dark:text-orange-400';
      case 'identifier':
        return 'text-gray-800 dark:text-gray-200';
      case 'interpolation':
        return 'text-purple-600 dark:text-purple-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-muted/30 dark:bg-muted/20 border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <span>{filename}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2 text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-1" />
              <span className="text-xs">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-1" />
              <span className="text-xs">Copy</span>
            </>
          )}
        </Button>
      </div>

      {/* Code Content */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {highlightedLines.map((line, idx) => (
            <div key={idx} className="flex hover:bg-muted/20">
              {showLineNumbers && (
                <div className="select-none w-12 flex-shrink-0 text-right pr-4 py-1 text-muted-foreground text-sm border-r border-border bg-muted/20">
                  {line.lineNumber}
                </div>
              )}
              <div className="flex-1 px-4 py-1">
                <code className="text-sm font-mono">
                  {line.tokens.map((token, tokenIdx) => (
                    <span key={tokenIdx} className={getTokenColor(token.type)}>
                      {token.value}
                    </span>
                  ))}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
