import { z } from "zod";

const NonEmptyName = z
  .string({ error: "Required" })
  .trim()
  .min(1, "Required")
  .max(30, "Too long");

const DateInput = z.preprocess((v) => {
  if (v instanceof Date) return v;
  if (typeof v === "string" || typeof v === "number") {
    const d = new Date(v);
    if (!isNaN(d.getTime())) return d;
  }
  return v;
}, z.date({ error: "DOB is required" }));

const SSN = z
  .string()
  .regex(/^\d{3}-?\d{2}-?\d{4}$/, "Enter a valid SSN (###-##-####)");

const MaritalStatus = z.enum(["single", "married", "divorced", "widowed"], {
  error: () => ({ message: "Select a valid marital status" }),
});

export const SpouseDetailsSchema = z.object({
  firstName: NonEmptyName,
  lastName: NonEmptyName,
  DOB: DateInput,
  isNominee: z.boolean({
    error: "isNominee is required",
  }),
});

export const GuardianDetailsSchema = z.object({
  firstName: NonEmptyName,
  lastName: NonEmptyName,
  DOB: DateInput,
  SSN: SSN,
});

function ageInYears(dob: Date, now = new Date()): number {
  const y = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  const adj = m < 0 || (m === 0 && now.getDate() < dob.getDate()) ? 1 : 0;
  return y - adj;
}

interface BasicDetailsContext {
    productType: 'PT1' | 'PT2'
}

export function getBasicDetailsSchema(ctx: BasicDetailsContext) {
  const {productType} = ctx;
  const requireDOB = ctx.productType === "PT1";
  const requireSSN = ctx.productType === "PT1";
  const Base = z.object({
    firstName: NonEmptyName,
    middleName: z.string().trim().optional(),
    lastName: NonEmptyName,
    DOB: DateInput.optional(),
    maritalStatus: MaritalStatus.optional(),
    country: z.string().trim().min(1, "Country is required"),
    SSN: SSN.optional(),
    spouseDetails: SpouseDetailsSchema.optional(),
    guardianDetails: GuardianDetailsSchema.optional(),
  });

  return Base.superRefine((data, ctxRefine) => {
    if (requireDOB && !data.DOB) {
      ctxRefine.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["DOB"],
        message: "DOB is required for product PT1",
      });
    }
    if (requireSSN && !data.SSN) {
      ctxRefine.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SSN"],
        message: "SSN is required for product PT1",
      });
    }
    const dob = data.DOB ?? undefined;
    const age = dob ? ageInYears(dob) : undefined;
    if (age !== undefined && age < 18) {
      if (!data.guardianDetails) {
        ctxRefine.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["guardianDetails"],
          message: "Guardian details are required for applicants under 18",
        });
      }
      // Optional: if maritalStatus was provided for a minor, you can ignore or warn.
      // Here we do nothing; business logic can decide to clear it in UI.
      return; // minors logic takes precedence over spouse rules
    }
    // 3–4) If maritalStatus is "married" -> spouseDetails required (for adults / unknown age)
    if (data.maritalStatus === "married" && !data.spouseDetails) {
      ctxRefine.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["spouseDetails"],
        message: "Spouse details are required when marital status is married",
      });
    }

  });
}

/** Types consumers can import */
export type SpouseDetailsSchema = z.infer<typeof SpouseDetailsSchema>;
export type GuardianDetailsSchema = z.infer<typeof GuardianDetailsSchema>;
export type BasicDetailsInputSchema = z.infer<ReturnType<typeof getBasicDetailsSchema>>;
