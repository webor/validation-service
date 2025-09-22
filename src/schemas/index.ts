import { createRegistry } from '../validator/core';
import { getBasicDetailsSchema } from './basicDetails.schema';

export const registry = createRegistry({
  basicDetails: { schema: getBasicDetailsSchema },
} as const);
