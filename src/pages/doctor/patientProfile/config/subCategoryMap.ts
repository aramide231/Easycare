export type SubCategory = {
  label: string;
  /** Investigation form: investigation field 3/4 width, amount 1/4. */
  fieldLayout?: "wide-investigation";
};

export const subCategoryMap: Record<string, SubCategory[]> = {
  "Ante Natal Care": [
    { label: "VITAL SIGNS" },
    { label: "PREVIOUS MEDICAL HISTORY" },
    { label: "FAMILY MEDICAL HISTORY" },
    { label: "NEW ANTENATAL BOOKING" },
    { label: "PREVIOUS PREGNANCY HISTORY" },
    { label: "PRESENTING COMPLAINTS" },
    { label: "PHYSICAL EXAMINATION" },
    { label: "DIAGNOSIS" },
    { label: "INVESTIGATION", fieldLayout: "wide-investigation" },
    { label: "MEDICAL IMAGING", fieldLayout: "wide-investigation" },
    { label: "X-RAY (RADIOGRAPHY)", fieldLayout: "wide-investigation" },
    { label: "PROCEDURE" },
    { label: "MEDICATION" },
    { label: "FOLLOW-UP VISIT" },
    { label: "REPORT WRITING" },
  ],

  "Child Birth": [
    { label: "STAGE 1: LABOUR" },
    { label: "STAGE 2: PUSHING & BIRTHING" },
    { label: "STAGE 3: DELIVERY OF PLACENTA" },
    { label: "STAGE 4: DELIVERY NOTE" },
    { label: "REPORT WRITING" },
  ],

  "Family Planning": [],

  "Fertility Clinics": [],

  "Immunization": [
    { label: "VITAL SIGNS" },
    { label: "VACCINE ADMINISTRATION" },
    { label: "MEDICATION" },
    { label: "FOLLOW-UP" },
    { label: "CLINICAL NOTES" },
  ],

  "Gen Consult": [
    { label: "VITAL SIGNS" },
    { label: "PRESENTING COMPLAINTS" },
    { label: "PHYSICAL EXAMINATION" },
    { label: "DIAGNOSIS" },
    { label: "INVESTIGATION", fieldLayout: "wide-investigation" },
    { label: "MEDICAL IMAGING", fieldLayout: "wide-investigation" },
    { label: "X-RAY (RADIOGRAPHY)", fieldLayout: "wide-investigation" },
    { label: "PROCEDURE" },
    { label: "MEDICATION" },
    { label: "REPORT WRITING" },
    { label: "IN-TAKE CHART" },
    { label: "OUTPUT CHART" },
    { label: "NURSING DISPENSES" },
    { label: "PHARMACY DISPENSE" },
  ],

  "Neo Natal Care": [
    { label: "VITAL SIGNS" },
    { label: "FEEDING CHART" },
    { label: "DIAGNOSIS" },
    { label: "INVESTIGATION", fieldLayout: "wide-investigation" },
    { label: "MEDICAL IMAGING", fieldLayout: "wide-investigation" },
    { label: "X-RAY (RADIOGRAPHY)", fieldLayout: "wide-investigation" },
    { label: "PROCEDURE" },
    { label: "MEDICATION" },
  ],

  "Post Natal Care": [
    { label: "VITAL SIGNS" },
    { label: "PRESENTING COMPLAINTS" },
    { label: "PHYSICAL EXAMINATION" },
    { label: "DIAGNOSIS" },
    { label: "INVESTIGATION", fieldLayout: "wide-investigation" },
    { label: "PROCEDURE" },
    { label: "MEDICATION" },
  ],

  "Specialist Consult": [
    { label: "PRESENTING COMPLAINTS" },
    { label: "PREVIOUS DENTAL HISTORY" },
    { label: "PREVIOUS DENTAL MEDICATION" },
  ],

  Surgical: [
    { label: "PRE-OPERATION NOTE" },
    { label: "POST-OPERATION NOTE" },
    { label: "POST-OPERATION ORDERS" },
    { label: "REPORT WRITING" },
  ],
};

export function getSubCategories(category: string | null): SubCategory[] {
  if (!category) return [];
  return subCategoryMap[category] ?? [];
}
