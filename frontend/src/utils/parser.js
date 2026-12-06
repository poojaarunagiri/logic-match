// Syntax Analyzer (Parser) for Emergency Rules
// Grammar:
// RULE      → IF CONDITION THEN ACTION
// CONDITION → IDENTIFIER OPERATOR VALUE
// ACTION    → IDENTIFIER ASSIGNMENT VALUE
// OPERATOR  → == | != | > | < | >= | <=
// ASSIGNMENT→ =
// VALUE     → IDENTIFIER | NUMBER | BOOLEAN

export const VALID_OPERATORS = ['==', '!=', '>', '<', '>=', '<='];

export function parseSyntax(tokens) {
  if (!tokens || tokens.length === 0) {
    return {
      isValid: false,
      status: 'Syntax Error',
      rules: [],
      errors: [
        {
          line: 1,
          error: 'No tokens found to parse. Please enter an emergency rule.',
          suggestion: 'Enter rules like: IF fire_detected == true THEN close_station = Central'
        }
      ]
    };
  }

  // Group tokens by line
  const linesMap = new Map();
  tokens.forEach(tok => {
    if (!linesMap.has(tok.line)) {
      linesMap.set(tok.line, []);
    }
    linesMap.get(tok.line).push(tok);
  });

  const parsedRules = [];
  const errors = [];

  for (const [lineNum, lineTokens] of linesMap.entries()) {
    // Skip empty lines
    if (!lineTokens || lineTokens.length === 0) continue;

    // Check for any UNKNOWN token
    const unknownTok = lineTokens.find(t => t.type === 'UNKNOWN');
    if (unknownTok) {
      errors.push({
        line: lineNum,
        error: `Illegal character '${unknownTok.token}' encountered.`,
        suggestion: `Remove or replace the character '${unknownTok.token}'.`
      });
      continue;
    }

    let ptr = 0;
    const len = lineTokens.length;

    // 1. Expect IF
    if (ptr >= len || lineTokens[ptr].type !== 'KEYWORD' || lineTokens[ptr].token !== 'IF') {
      errors.push({
        line: lineNum,
        error: `Expected 'IF' keyword at beginning of rule.`,
        suggestion: `Start the rule with 'IF' (e.g., IF <condition> THEN <action>).`
      });
      continue;
    }
    ptr++;

    // 2. Expect Condition: IDENTIFIER
    if (ptr >= len) {
      errors.push({
        line: lineNum,
        error: `Incomplete rule: Expected condition variable after 'IF'.`,
        suggestion: `Specify a condition variable like 'fire_detected' or 'platform_crowded'.`
      });
      continue;
    }

    const condVarToken = lineTokens[ptr];
    if (condVarToken.type !== 'IDENTIFIER') {
      errors.push({
        line: lineNum,
        error: `Expected condition identifier after 'IF', but found '${condVarToken.token}' (${condVarToken.type}).`,
        suggestion: `Use an identifier like 'fire_detected' or 'station_blocked'.`
      });
      continue;
    }
    ptr++;

    // 3. Expect Operator: COMPARISON
    if (ptr >= len) {
      errors.push({
        line: lineNum,
        error: `Expected comparison operator after condition variable '${condVarToken.token}'.`,
        suggestion: `Add a comparison operator like '==', '!=', '>', '<', '>=', or '<=' (e.g. ${condVarToken.token} == true).`
      });
      continue;
    }

    const opToken = lineTokens[ptr];
    if (opToken.type !== 'COMPARISON' || !VALID_OPERATORS.includes(opToken.token)) {
      errors.push({
        line: lineNum,
        error: `Invalid comparison operator '${opToken.token}'.`,
        suggestion: `Replace with a valid operator: ==, !=, >, <, >=, <=.`
      });
      continue;
    }
    ptr++;

    // 4. Expect Condition Value: NUMBER, BOOLEAN, or IDENTIFIER
    if (ptr >= len) {
      errors.push({
        line: lineNum,
        error: `Expected value after operator '${opToken.token}'.`,
        suggestion: `Provide a value such as 'true', 'false', or a numeric threshold.`
      });
      continue;
    }

    const condValToken = lineTokens[ptr];
    if (!['NUMBER', 'BOOLEAN', 'IDENTIFIER'].includes(condValToken.type)) {
      errors.push({
        line: lineNum,
        error: `Expected valid value after operator '${opToken.token}', but found '${condValToken.token}'.`,
        suggestion: `Use a boolean (true/false), number, or identifier value.`
      });
      continue;
    }
    ptr++;

    // 5. Expect THEN keyword
    if (ptr >= len || lineTokens[ptr].type !== 'KEYWORD' || lineTokens[ptr].token !== 'THEN') {
      errors.push({
        line: lineNum,
        error: `Expected 'THEN' after condition.`,
        suggestion: `Add 'THEN' between condition and action (e.g., IF condition THEN action).`
      });
      continue;
    }
    ptr++;

    // 6. Expect Action: IDENTIFIER
    if (ptr >= len) {
      errors.push({
        line: lineNum,
        error: `Expected action variable after 'THEN'.`,
        suggestion: `Specify an action variable like 'close_station', 'reroute_passengers', or 'route_passengers'.`
      });
      continue;
    }

    const actionVarToken = lineTokens[ptr];
    if (actionVarToken.type !== 'IDENTIFIER') {
      errors.push({
        line: lineNum,
        error: `Expected action identifier after 'THEN', but found '${actionVarToken.token}'.`,
        suggestion: `Use an action identifier such as 'close_station = Central'.`
      });
      continue;
    }
    ptr++;

    // 7. Expect Assignment '='
    if (ptr >= len || lineTokens[ptr].type !== 'ASSIGNMENT' || lineTokens[ptr].token !== '=') {
      errors.push({
        line: lineNum,
        error: `Expected assignment '=' after action variable '${actionVarToken.token}'.`,
        suggestion: `Insert '=' after '${actionVarToken.token}' (e.g., ${actionVarToken.token} = Central).`
      });
      continue;
    }
    ptr++;

    // 8. Expect Action Value
    if (ptr >= len) {
      errors.push({
        line: lineNum,
        error: `Expected target value after '=' in action.`,
        suggestion: `Specify a station name or target action (e.g., Central, North, Exit).`
      });
      continue;
    }

    const actionValToken = lineTokens[ptr];
    if (!['IDENTIFIER', 'NUMBER', 'BOOLEAN'].includes(actionValToken.type)) {
      errors.push({
        line: lineNum,
        error: `Expected valid target value after '=', but found '${actionValToken.token}'.`,
        suggestion: `Specify a station name (e.g., Central, North, Airport) or 'Exit'.`
      });
      continue;
    }
    ptr++;

    // 9. Check for unexpected trailing tokens
    if (ptr < len) {
      const extraTokens = lineTokens.slice(ptr).map(t => t.token).join(' ');
      errors.push({
        line: lineNum,
        error: `Unexpected extra tokens '${extraTokens}' at end of rule.`,
        suggestion: `Remove the trailing tokens '${extraTokens}'. Each rule must follow 'IF condition THEN action'.`
      });
      continue;
    }

    // Successfully parsed this rule
    parsedRules.push({
      line: lineNum,
      raw: lineTokens.map(t => t.lexeme).join(' '),
      isValid: true,
      condition: {
        variable: condVarToken.token,
        operator: opToken.token,
        value: condValToken.token,
        valueType: condValToken.type
      },
      action: {
        variable: actionVarToken.token,
        assignment: '=',
        value: actionValToken.token,
        valueType: actionValToken.type
      }
    });
  }

  const isValid = errors.length === 0 && parsedRules.length > 0;

  return {
    isValid,
    status: isValid ? 'Valid Syntax' : 'Syntax Error',
    rules: parsedRules,
    errors
  };
}
