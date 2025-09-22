import express from "express";
import { registry } from "./schemas";
import { createValidator } from "./validator/core";

const app = express();
app.use(express.json());

const validate = createValidator(registry);
const validateAny = validate as (
  schemaKey: keyof typeof registry,
  inputData: unknown,
  context: any
) => any;

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
  
// POST /validate/:schemaKey  with JSON body { data, context? }
app.post("/validate/:schemaKey", (req, res) => {
  const schemaKey = req.params.schemaKey as keyof typeof registry;
  const { inputData, context } = (req.body ?? {}) as {
    inputData: unknown;
    context?: unknown;
  };
  if (typeof inputData === "undefined") {
    return res.status(400).json({ error: "inputData is required in request body" });
  }
  try {
    const result = validateAny(schemaKey, inputData, context ?? {});
    if (result.success) return res.json({ success: true, data: result.data });
    return res.json({ success: false, issues: result.error.issues });
  } catch (err) {
    return res.status(400).json({ error: (err as Error).message });
  }
});

// 404 fallback
app.use((_req, res) => res.status(404).json({ error: "Not Found" }));

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  console.log(`Validation service listening on http://localhost:${PORT}`);
});
