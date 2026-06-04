import { z } from "zod";

export const FieldSchema = z.object({
  name: z.string(),
  type: z.enum([
    "text",
    "email",
    "number",
    "textarea",
    "select",
    "checkbox",
    "date",
  ]),
  required: z.boolean().default(false),
});

export const FormSchema = z.object({
  title: z.string(),
  fields: z.array(z.string()),
});

export const TableSchema = z.object({
  title: z.string(),
  columns: z.array(z.string()),
});

export const AppSchemaValidator = z.object({
  fields: z.array(FieldSchema),
  forms: z.array(FormSchema).optional().default([]),
  tables: z.array(TableSchema).optional().default([]),
});

export type AppSchema = z.infer<typeof AppSchemaValidator>;
