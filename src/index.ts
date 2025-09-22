// Central public API barrel for validation-service

import { createValidator } from "./validator/core";
import { registry } from "./schemas";

// Main validator entry point
export const validateInput = createValidator(registry); 

// Re-export the registry for advanced use
export { registry };

// Re-export schema factories and schema objects (single source of truth)
export {
  getBasicDetailsSchema,
  BasicDetailsInputSchema,
  SpouseDetailsSchema,
  GuardianDetailsSchema,
} from "./schemas/basicDetails.schema";
