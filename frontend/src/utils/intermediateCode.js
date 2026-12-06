// Intermediate Code Generator (Three-Address Code / 3AC)
// Generates standard quadruples / 3AC instructions for emergency rules

export function generateIntermediateCode(parsedRules) {
  if (!parsedRules || parsedRules.length === 0) {
    return {
      codeText: '',
      instructions: [],
      ruleIRs: []
    };
  }

  const instructions = [];
  const ruleIRs = [];
  let tempCounter = 1;
  let labelCounter = 1;

  parsedRules.forEach((rule, idx) => {
    const tempVar = `t${tempCounter++}`;
    const labelTrue = `L${labelCounter++}`;
    const labelFalse = `L${labelCounter++}`;

    const condExpr = `${rule.condition.variable} ${rule.condition.operator} ${rule.condition.value}`;
    const actionExpr = `${rule.action.variable} = ${rule.action.value}`;

    // Standard 3AC sequence for IF-THEN:
    // 1. t_n = condition
    // 2. IF t_n GOTO L_true
    // 3. GOTO L_false
    // 4. L_true:
    // 5.   action
    // 6. L_false:

    const ruleLines = [
      `${tempVar} = ${condExpr}`,
      `IF ${tempVar} GOTO ${labelTrue}`,
      `GOTO ${labelFalse}`,
      `${labelTrue}:`,
      `  ${actionExpr}`,
      `${labelFalse}:`
    ];

    ruleLines.forEach(line => instructions.push(line));

    ruleIRs.push({
      ruleIndex: idx + 1,
      line: rule.line,
      tempVar,
      labelTrue,
      labelFalse,
      condition: { ...rule.condition },
      action: { ...rule.action },
      condExpr,
      actionExpr,
      instructions: ruleLines
    });
  });

  return {
    codeText: instructions.join('\n'),
    instructions,
    ruleIRs
  };
}
