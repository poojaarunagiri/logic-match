// Lexical Analyzer for Emergency Rules
// Recognizes KEYWORD, IDENTIFIER, NUMBER, BOOLEAN, COMPARISON, ASSIGNMENT, and UNKNOWN

export const KEYWORDS = ['IF', 'THEN', 'ELSE', 'AND', 'OR'];
export const BOOLEANS = ['true', 'false'];

export function tokenizeInput(inputText) {
  if (!inputText || typeof inputText !== 'string') {
    return { tokens: [], lines: 0, errors: [] };
  }

  const rawLines = inputText.split('\n');
  const tokens = [];
  const errors = [];

  rawLines.forEach((lineText, lineIdx) => {
    const lineNumber = lineIdx + 1;
    let i = 0;
    const len = lineText.length;

    while (i < len) {
      const char = lineText[i];

      // Ignore whitespace
      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // Check comments (// or #)
      if ((char === '/' && lineText[i + 1] === '/') || char === '#') {
        break; // skip rest of line
      }

      // Two-character operators
      const twoChar = lineText.slice(i, i + 2);
      if (['==', '!=', '>=', '<='].includes(twoChar)) {
        tokens.push({
          line: lineNumber,
          token: twoChar,
          lexeme: twoChar,
          type: 'COMPARISON',
          column: i + 1
        });
        i += 2;
        continue;
      }

      // Single-character comparison operators
      if (['>', '<'].includes(char)) {
        tokens.push({
          line: lineNumber,
          token: char,
          lexeme: char,
          type: 'COMPARISON',
          column: i + 1
        });
        i++;
        continue;
      }

      // Assignment operator '='
      if (char === '=') {
        tokens.push({
          line: lineNumber,
          token: char,
          lexeme: char,
          type: 'ASSIGNMENT',
          column: i + 1
        });
        i++;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(char)) {
        let numStr = '';
        const startCol = i + 1;
        while (i < len && /[0-9]/.test(lineText[i])) {
          numStr += lineText[i];
          i++;
        }
        tokens.push({
          line: lineNumber,
          token: numStr,
          lexeme: numStr,
          type: 'NUMBER',
          column: startCol
        });
        continue;
      }

      // Identifiers, Keywords, Booleans
      if (/[a-zA-Z_]/.test(char)) {
        let ident = '';
        const startCol = i + 1;
        while (i < len && /[a-zA-Z0-9_]/.test(lineText[i])) {
          ident += lineText[i];
          i++;
        }

        const upperIdent = ident.toUpperCase();
        const lowerIdent = ident.toLowerCase();

        if (KEYWORDS.includes(upperIdent)) {
          tokens.push({
            line: lineNumber,
            token: upperIdent,
            lexeme: ident,
            type: 'KEYWORD',
            column: startCol
          });
        } else if (BOOLEANS.includes(lowerIdent)) {
          tokens.push({
            line: lineNumber,
            token: lowerIdent,
            lexeme: ident,
            type: 'BOOLEAN',
            column: startCol
          });
        } else {
          tokens.push({
            line: lineNumber,
            token: ident,
            lexeme: ident,
            type: 'IDENTIFIER',
            column: startCol
          });
        }
        continue;
      }

      // Unknown/Illegal characters
      tokens.push({
        line: lineNumber,
        token: char,
        lexeme: char,
        type: 'UNKNOWN',
        column: i + 1
      });
      errors.push({
        line: lineNumber,
        column: i + 1,
        message: `Unrecognized character '${char}'`
      });
      i++;
    }
  });

  return {
    tokens,
    lines: rawLines.length,
    errors
  };
}
