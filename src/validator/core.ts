import { any } from "zod";

export type SchemaFactory<C> = (ctx: C) => any;

export type SchemaEntry<C> = {
  schema: SchemaFactory<C>;
};

export function createRegistry<R extends Record<string, SchemaEntry<any>>>(reg: R) {
  return reg;
}

export function createValidator<R extends Record<string, SchemaEntry<any>>>(registry: R) {
  return function validateInput<K extends keyof R>(
    schemaKey: K,
    inputData: unknown,
    context: Parameters<R[K]["schema"]>[0]
  ) {
    const entry = registry[schemaKey];
    if (!entry) throw new Error(`Schema not found for key: ${String(schemaKey)}`);
    const schema = entry.schema(context);
    return schema.safeParse(inputData); // Zod returns { success, data | error }
  };
}