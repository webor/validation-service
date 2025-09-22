import { describe, it, expect } from "vitest";
import { getBasicDetailsSchema } from "./basicDetails.schema";

describe("getBasicDetailsSchema", () => {
  it("requires DOB and SSN for PT1 via refine", () => {
    const schema = getBasicDetailsSchema({ productType: "PT1" });
    const result = schema.safeParse({
      firstName: "John",
      lastName: "Doe",
      country: "US",
      // DOB and SSN intentionally omitted
    });
    expect(result.success).toBe(false);
    const messages = result.success ? [] : result.error.issues.map((i) => i.message);
    expect(messages).toContain("DOB is required for product PT1");
    expect(messages).toContain("SSN is required for product PT1");
  });

  it("requires guardianDetails for minors", () => {
    const schema = getBasicDetailsSchema({ productType: "PT2" });
    // 10 years old
    const tenYearsAgo = new Date();
    tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);

    const result = schema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      country: "US",
      DOB: tenYearsAgo,
      maritalStatus: "single",
      // guardianDetails omitted
    });
    expect(result.success).toBe(false);
    const messages = result.success ? [] : result.error.issues.map((i) => i.message);
    expect(messages).toContain(
      "Guardian details are required for applicants under 18"
    );
  });

  it("requires spouseDetails when married for adults", () => {
    const schema = getBasicDetailsSchema({ productType: "PT2" });
    const adultDOB = new Date();
    adultDOB.setFullYear(adultDOB.getFullYear() - 30);

    const result = schema.safeParse({
      firstName: "Alex",
      lastName: "Smith",
      country: "US",
      DOB: adultDOB,
      maritalStatus: "married",
      // spouseDetails omitted
    });
    expect(result.success).toBe(false);
    const messages = result.success ? [] : result.error.issues.map((i) => i.message);
    expect(messages).toContain(
      "Spouse details are required when marital status is married"
    );
  });

  it("passes when single adult with minimal valid fields", () => {
    const schema = getBasicDetailsSchema({ productType: "PT2" });
    const adultDOB = new Date();
    adultDOB.setFullYear(adultDOB.getFullYear() - 25);

    const result = schema.safeParse({
      firstName: "Sam",
      lastName: "Taylor",
      country: "US",
      DOB: adultDOB,
      maritalStatus: "single",
    });
    expect(result.success).toBe(true);
  });
});

