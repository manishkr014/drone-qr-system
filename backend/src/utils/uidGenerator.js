const crypto = require('crypto');

/**
 * Generate unique drone identifier
 * 
 * Supports two formats:
 * 1. Enterprise Format (3+ params): IN-{MODEL}-{BATCH}-{YEAR}-{RANDOM8HEX}
 *    Example: IN-X4-B01-2026-AB92F8D1
 * 2. Legacy Format (2 params): IN-{MODEL}-{YEAR}-{RANDOM8HEX}
 *    Example: IN-X4-2026-AB92F8D1
 * 
 * Usage:
 * - New enterprise format: generateUID('X4', 'B01', 2026)
 * - With default year: generateUID('X4', 'B01')
 * - Legacy format: generateUID('X4', 2026)
 * 
 * @param {string} modelName - Drone model name (e.g., "X4")
 * @param {string|number} batchOrYear - Production batch (enterprise) or year (legacy)
 * @param {number} year - Manufacturing year (enterprise format only, optional)
 * @returns {string} - Generated UID
 * 
 * @throws {Error} If parameters are invalid
 */
function generateUID(modelName, batchOrYear, year = null) {
  // Validate required parameters
  if (!modelName) {
    throw new Error('modelName is required');
  }

  // Determine format based on parameter types
  // If batchOrYear is a number, treat as legacy format (2 params): generateUID(model, year)
  // If batchOrYear is a string, treat as enterprise format (3 params): generateUID(model, batch, year)
  
  if (typeof batchOrYear === 'number' && year === null) {
    // Legacy format: generateUID(model, year)
    const yearValue = batchOrYear;
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    // Format: IN-{MODEL}-{YEAR}-{RANDOM8HEX}
    return `IN-${modelName.toUpperCase()}-${yearValue}-${randomHex}`;
  } else {
    // Enterprise format: generateUID(model, batch, year)
    if (!batchOrYear) {
      throw new Error('Production batch is required for enterprise format');
    }
    
    const productionBatch = batchOrYear;
    const yearValue = year || new Date().getFullYear();
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    
    // Format: IN-{MODEL}-{BATCH}-{YEAR}-{RANDOM8HEX}
    return `IN-${modelName.toUpperCase()}-${productionBatch.toUpperCase()}-${yearValue}-${randomHex}`;
  }
}

/**
 * Generate legacy UID format (explicit function for clarity)
 * Format: IN-{MODEL}-{YEAR}-{RANDOMHEX}
 * 
 * @deprecated Use generateUID(modelName, year) or generateUID(modelName, batch, year) instead
 * @param {string} model - Drone model name
 * @param {number} year - Manufacturing year
 */
function generateUIDLegacy(model, year) {
  return generateUID(model, year);
}

module.exports = { generateUID, generateUIDLegacy };
module.exports.default = generateUID;
