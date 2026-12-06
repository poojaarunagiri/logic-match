// Code Optimizer for Three-Address Code
// Implements:
// 1. Constant Folding
// 2. Constant Propagation
// 3. Dead Code Removal / Jump Optimization

export function optimizeCode(intermediateResult) {
  if (!intermediateResult || !intermediateResult.ruleIRs || intermediateResult.ruleIRs.length === 0) {
    return {
      beforeCode: '',
      afterCode: '',
      instructionsBefore: 0,
      instructionsAfter: 0,
      instructionsRemoved: 0,
      status: 'No optimization required',
      techniquesApplied: []
    };
  }

  const beforeInstructions = intermediateResult.instructions.filter(l => l.trim().length > 0);
  const instructionsBeforeCount = beforeInstructions.length;

  const optimizedRules = [];
  const techniquesSet = new Set();

  intermediateResult.ruleIRs.forEach(ir => {
    let condVar = ir.condition.variable;
    let condOp = ir.condition.operator;
    let condVal = ir.condition.value;
    const actionExpr = ir.actionExpr;
    const tempVar = ir.tempVar;
    const labelTrue = ir.labelTrue;
    const labelFalse = ir.labelFalse;

    // Check if both sides are static constants (Constant Folding)
    const isVarNumber = !isNaN(Number(condVar));
    const isValNumber = !isNaN(Number(condVal));
    const isVarBool = condVar === 'true' || condVar === 'false';
    const isValBool = condVal === 'true' || condVal === 'false';

    let staticFoldResult = null;

    if (isVarNumber && isValNumber) {
      const n1 = Number(condVar);
      const n2 = Number(condVal);
      if (condOp === '>') staticFoldResult = n1 > n2;
      else if (condOp === '<') staticFoldResult = n1 < n2;
      else if (condOp === '>=') staticFoldResult = n1 >= n2;
      else if (condOp === '<=') staticFoldResult = n1 <= n2;
      else if (condOp === '==') staticFoldResult = n1 === n2;
      else if (condOp === '!=') staticFoldResult = n1 !== n2;
      techniquesSet.add('Constant Folding');
    } else if (isVarBool && isValBool) {
      const b1 = condVar === 'true';
      const b2 = condVal === 'true';
      if (condOp === '==') staticFoldResult = b1 === b2;
      else if (condOp === '!=') staticFoldResult = b1 !== b2;
      techniquesSet.add('Constant Folding');
    }

    // Optimization cases:
    if (staticFoldResult === true) {
      // Condition statically true
      // Constant Propagation: tempVar = true -> IF true GOTO L_true
      // Dead Code Removal: GOTO L_false and branch test are eliminated entirely
      techniquesSet.add('Constant Propagation');
      techniquesSet.add('Dead Code Removal');
      optimizedRules.push([
        `// Static condition evaluated to TRUE (${ir.condExpr})`,
        `  ${actionExpr}`
      ]);
    } else if (staticFoldResult === false) {
      // Condition statically false
      // Dead Code Removal: entire action block is unreachable and eliminated
      techniquesSet.add('Constant Propagation');
      techniquesSet.add('Dead Code Removal');
      optimizedRules.push([
        `// Dead Code Pruned: Condition statically FALSE (${ir.condExpr})`
      ]);
    } else {
      // Dynamic condition (e.g. fire_detected == true)
      // Standard 3AC optimization:
      // 1. Temporary variable folding / condition test inlining (Dead Store Elimination)
      // 2. Branch inversion & Jump simplification (Dead Code / Unconditional Jump Removal)
      // Original 6 lines:
      //   t1 = cond
      //   IF t1 GOTO L1
      //   GOTO L2
      //   L1:
      //     action
      //   L2:
      //
      // Optimized 3 lines:
      //   IF NOT (${ir.condExpr}) GOTO ${labelFalse}
      //     ${actionExpr}
      //   ${labelFalse}:

      techniquesSet.add('Constant Propagation & Variable Inlining');
      techniquesSet.add('Dead Jump Elimination');

      optimizedRules.push([
        `IF NOT (${ir.condExpr}) GOTO ${labelFalse}`,
        `  ${actionExpr}`,
        `${labelFalse}:`
      ]);
    }
  });

  const afterInstructions = [];
  optimizedRules.forEach(ruleBlock => {
    ruleBlock.forEach(line => afterInstructions.push(line));
  });

  const instructionsAfterCount = afterInstructions.filter(l => l.trim().length > 0 && !l.trim().startsWith('//')).length;
  const removed = Math.max(0, instructionsBeforeCount - instructionsAfterCount);

  const status = removed > 0 ? 'Completed' : 'No optimization required';

  return {
    beforeCode: intermediateResult.codeText,
    afterCode: afterInstructions.join('\n'),
    instructionsBefore: instructionsBeforeCount,
    instructionsAfter: instructionsAfterCount,
    instructionsRemoved: removed,
    status,
    techniquesApplied: Array.from(techniquesSet)
  };
}
