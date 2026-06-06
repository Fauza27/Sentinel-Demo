// Ticket validation utilities

/**
 * Validates if a product ID is in the correct format
 * Product IDs should be alphanumeric strings with optional hyphens and underscores
 */
export function isValidProductId(productId: string): boolean {
  if (!productId || typeof productId !== 'string') {
    return false;
  }

  // Product ID should be non-empty and contain only alphanumeric characters, hyphens, and underscores
  const productIdRegex = /^[a-zA-Z0-9_-]+$/;
  return productIdRegex.test(productId) && productId.length > 0 && productId.length <= 50;
}

/**
 * Validates if a timestamp is in valid ISO format
 * Accepts ISO 8601 format strings
 */
export function isValidISOTimestamp(timestamp: string): boolean {
  if (!timestamp || typeof timestamp !== 'string') {
    return false;
  }

  try {
    const date = new Date(timestamp);
    // Check if the date is valid and the string matches ISO format
    return !isNaN(date.getTime()) && timestamp === date.toISOString();
  } catch {
    return false;
  }
}

/**
 * Validates if duration is a positive number
 */
export function isValidDuration(duration: number): boolean {
  return typeof duration === 'number' && duration > 0 && isFinite(duration);
}

/**
 * Validates ticket status
 */
export function isValidTicketStatus(status: string): boolean {
  const validStatuses = ['Scheduled', 'In Progress', 'Completed', 'Cancelled'];
  return validStatuses.includes(status);
}

/**
 * Validates maintenance type
 */
export function isValidMaintenanceType(type: string): boolean {
  const validTypes = ['Preventive', 'Corrective', 'Emergency'];
  return validTypes.includes(type);
}