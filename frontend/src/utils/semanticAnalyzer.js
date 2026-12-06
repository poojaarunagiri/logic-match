// Semantic Analyzer for Emergency Rules
// Checks: Variable validity, Data type validity, Operator compatibility, Condition validity, Action validity

export const VALID_STATIONS = [
  'Central',
  'Park',
  'Museum',
  'Airport',
  'North',
  'South',
  'East',
  'West'
];

export const CONDITION_VARIABLES = {
  fire_detected: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  },
  station_blocked: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  },
  platform_crowded: {
    type: 'NUMBER',
    allowedOperators: ['==', '!=', '>', '<', '>=', '<='],
    validateValue: val => !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100
  },
  smoke_level: {
    type: 'NUMBER',
    allowedOperators: ['==', '!=', '>', '<', '>=', '<='],
    validateValue: val => !isNaN(Number(val)) && Number(val) >= 0
  },
  water_leakage: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  },
  power_failure: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  },
  medical_emergency: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  },
  track_obstruction: {
    type: 'BOOLEAN',
    allowedOperators: ['==', '!='],
    validateValue: val => val?.toLowerCase() === 'true' || val?.toLowerCase() === 'false'
  }
};

export const ACTION_VARIABLES = {
  close_station: {
    type: 'STATION',
    validateValue: val => VALID_STATIONS.some(s => s.toLowerCase() === val?.toLowerCase())
  },
  reroute_passengers: {
    type: 'STATION',
    validateValue: val => VALID_STATIONS.some(s => s.toLowerCase() === val?.toLowerCase())
  },
  route_passengers: {
    type: 'STATION_OR_EXIT',
    validateValue: val => VALID_STATIONS.some(s => s.toLowerCase() === val?.toLowerCase()) || val?.toLowerCase() === 'exit'
  },
  evacuate_station: {
    type: 'STATION',
    validateValue: val => VALID_STATIONS.some(s => s.toLowerCase() === val?.toLowerCase())
  },
  speed_limit: {
    type: 'NUMBER',
    validateValue: val => !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 120
  }
};

export function performSemanticAnalysis(parsedRules) {
  if (!parsedRules || parsedRules.length === 0) {
    return {
      isValid: false,
      status: 'Semantic Error',
      table: [],
      errors: [
        {
          line: 1,
          error: 'No valid syntax rules available for semantic checking.'
        }
      ]
    };
  }

  const table = [];
  const errors = [];

  parsedRules.forEach(rule => {
    const line = rule.line;
    const condVar = rule.condition.variable;
    const condOp = rule.condition.operator;
    const condVal = rule.condition.value;

    const actionVar = rule.action.variable;
    const actionVal = rule.action.value;

    // 1. Check Condition Variable Validity
    const condMeta = CONDITION_VARIABLES[condVar];
    if (!condMeta) {
      errors.push({
        line,
        variable: condVar,
        error: `Unknown condition variable: '${condVar}'.`,
        suggestion: `Recognized condition variables: ${Object.keys(CONDITION_VARIABLES).join(', ')}.`
      });
      table.push({
        variable: condVar,
        type: 'UNKNOWN',
        value: condVal,
        status: 'Invalid (Unknown Variable)',
        line
      });
    } else {
      // Check Operator compatibility
      let opValid = condMeta.allowedOperators.includes(condOp);
      if (!opValid) {
        errors.push({
          line,
          variable: condVar,
          error: `Incompatible operator '${condOp}' for ${condMeta.type} variable '${condVar}'.`,
          suggestion: `Allowed operators for ${condVar}: ${condMeta.allowedOperators.join(', ')}.`
        });
      }

      // Check Value validity for type
      let valValid = condMeta.validateValue(condVal);
      if (!valValid) {
        errors.push({
          line,
          variable: condVar,
          error: `Incompatible value '${condVal}' for ${condMeta.type} variable '${condVar}'.`,
          suggestion: condMeta.type === 'BOOLEAN' ? `Expected 'true' or 'false'.` : `Expected numeric value.`
        });
      }

      const condStatus = opValid && valValid ? 'Valid' : 'Invalid';
      table.push({
        variable: condVar,
        type: condMeta.type,
        value: condVal,
        status: condStatus,
        line
      });
    }

    // 2. Check Action Variable Validity
    const actMeta = ACTION_VARIABLES[actionVar];
    if (!actMeta) {
      errors.push({
        line,
        variable: actionVar,
        error: `Unknown action variable: '${actionVar}'.`,
        suggestion: `Recognized action variables: ${Object.keys(ACTION_VARIABLES).join(', ')}.`
      });
      table.push({
        variable: actionVar,
        type: 'UNKNOWN',
        value: actionVal,
        status: 'Invalid (Unknown Action)',
        line
      });
    } else {
      let actValValid = actMeta.validateValue(actionVal);
      if (!actValValid) {
        errors.push({
          line,
          variable: actionVar,
          error: `Invalid value '${actionVal}' for action '${actionVar}'.`,
          suggestion: `Valid values: ${VALID_STATIONS.join(', ')}${actMeta.type === 'STATION_OR_EXIT' ? ', Exit' : ''}.`
        });
      }

      table.push({
        variable: actionVar,
        type: actMeta.type,
        value: actionVal,
        status: actValValid ? 'Valid' : 'Invalid',
        line
      });
    }
  });

  const isValid = errors.length === 0;

  return {
    isValid,
    status: isValid ? 'Valid' : 'Semantic Error',
    table,
    errors
  };
}
