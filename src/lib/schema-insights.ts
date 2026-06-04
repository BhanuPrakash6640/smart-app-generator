import { AppSchema } from "@/lib/schema-validator";

const DOMAIN_KEYWORDS: Array<{ domain: string; keywords: string[] }> = [
  { domain: "Healthcare", keywords: ["health", "clinic", "patient", "doctor", "medical", "appointment"] },
  { domain: "Education", keywords: ["education", "student", "course", "faculty", "school", "class"] },
  { domain: "Finance", keywords: ["finance", "invoice", "payment", "expense", "budget", "accounting"] },
  { domain: "Human Resources", keywords: ["employee", "hr", "hiring", "payroll", "staff", "candidate"] },
  { domain: "Retail", keywords: ["retail", "product", "order", "customer", "cart", "inventory"] },
  { domain: "Real Estate", keywords: ["property", "listing", "tenant", "lease", "real estate", "broker"] },
  { domain: "Logistics", keywords: ["shipment", "delivery", "warehouse", "fleet", "logistics", "tracking"] },
  { domain: "Hospitality", keywords: ["hotel", "guest", "reservation", "room", "hospitality", "booking"] },
  { domain: "Legal", keywords: ["legal", "case", "client", "matter", "contract", "law"] },
];

export function formatLabel(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function cleanAssetTitle(value: string) {
  return formatLabel(value)
    .replace(/\b(Form|Table|List|Management)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function inferBusinessDomain(prompt: string, schema?: AppSchema | null) {
  const source = [
    prompt,
    ...(schema?.forms?.map((form) => form.title) ?? []),
    ...(schema?.tables?.map((table) => table.title) ?? []),
    ...(schema?.fields?.map((field) => field.name) ?? []),
  ]
    .join(" ")
    .toLowerCase();

  const match = DOMAIN_KEYWORDS.find(({ keywords }) =>
    keywords.some((keyword) => source.includes(keyword))
  );

  return match?.domain ?? "Business Operations";
}

export function getGeneratedForms(schema: AppSchema) {
  return dedupe(
    (schema.forms ?? []).map((form) => formatLabel(form.title)).filter(Boolean)
  );
}

export function getGeneratedTables(schema: AppSchema) {
  return dedupe(
    (schema.tables ?? []).map((table) => formatLabel(table.title)).filter(Boolean)
  );
}

export function getDetectedEntities(schema: AppSchema) {
  const fromTables = (schema.tables ?? []).map((table) => cleanAssetTitle(table.title));
  const fromForms = (schema.forms ?? []).map((form) => cleanAssetTitle(form.title));
  const fallbackFromFields = (schema.fields ?? []).slice(0, 4).map((field) => cleanAssetTitle(field.name));

  return dedupe([...fromTables, ...fromForms, ...fallbackFromFields]).filter(Boolean);
}

function dedupe(values: string[]) {
  return Array.from(new Set(values));
}
