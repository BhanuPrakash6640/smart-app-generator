"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { AppSchema } from "@/lib/schema-validator";
import { useRouter } from "next/navigation";
import { formatLabel } from "@/lib/schema-insights";

interface DynamicFormProps {
  projectId: string;
  schema: AppSchema;
}

export default function DynamicForm({ projectId, schema }: DynamicFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  let fieldsToRender = schema.fields;
  const targetForm = schema.forms?.[0];
  if (targetForm && targetForm.fields && targetForm.fields.length > 0) {
    fieldsToRender = schema.fields.filter((field) =>
      targetForm.fields.includes(field.name)
    );
  }

  const dynamicZodeSchema = z.object(
    fieldsToRender.reduce(
      (acc, field) => {
        let fieldSchema: z.ZodTypeAny;

        switch (field.type) {
          case "email":
            fieldSchema = z.string().email("Invalid email address");
            break;
          case "number":
            fieldSchema = z.coerce.number();
            break;
          case "checkbox":
            fieldSchema = z.boolean();
            break;
          default:
            fieldSchema = z.string();
        }

        if (field.required) {
          if (field.type === "checkbox") {
            fieldSchema = z
              .boolean()
              .refine((value) => value === true, "This field is required");
          } else if (field.type !== "number") {
            fieldSchema = (fieldSchema as z.ZodString).min(
              1,
              "This field is required"
            );
          }
        } else {
          fieldSchema = fieldSchema.optional().or(z.literal(""));
        }

        acc[field.name] = fieldSchema;
        return acc;
      },
      {} as Record<string, z.ZodTypeAny>
    )
  );

  type FormData = z.infer<typeof dynamicZodeSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(dynamicZodeSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          data,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save record");
      }

      setMessage({ type: "success", text: "Record created successfully." });
      reset();
      router.refresh();
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: "Failed to create record. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!fieldsToRender || fieldsToRender.length === 0) {
    return (
      <div className="empty-state-card no-fields">
        <h3>No fields available</h3>
        <p>Schema is being generated. Refresh the page shortly.</p>
      </div>
    );
  }

  return (
    <div className="dynamic-form-container">
      <div className="form-panel-header">
        <div>
          <h2 className="dynamic-form-title">
            {targetForm?.title ?? "Create Record"}
          </h2>
          <p className="dashboard-subtitle">
            Complete the fields below to add a new record.
          </p>
        </div>
        <span className="records-badge">{fieldsToRender.length} fields</span>
      </div>

      {message && (
        <div
          className={`form-message ${
            message.type === "error" ? "auth-error" : "success-message"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="dynamic-form">
        <div className="dynamic-form-grid">
          {fieldsToRender.map((field) => (
            <div key={field.name} className="form-group dynamic-form-group">
              <label htmlFor={field.name} className="flex-row">
                {formatLabel(field.name)}
                {field.required && <span className="required-star">*</span>}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  id={field.name}
                  {...register(field.name)}
                  className="modal-textarea dynamic-input"
                  placeholder={`Enter ${formatLabel(field.name).toLowerCase()}`}
                />
              ) : field.type === "select" ? (
                <select
                  id={field.name}
                  {...register(field.name)}
                  className="search-input full-width dynamic-input"
                >
                  <option value="">Select an option...</option>
                  <option value="Option 1">Option A</option>
                  <option value="Option 2">Option B</option>
                </select>
              ) : field.type === "checkbox" ? (
                <input
                  type="checkbox"
                  id={field.name}
                  {...register(field.name)}
                  className="dynamic-checkbox"
                />
              ) : (
                <input
                  type={field.type}
                  id={field.name}
                  {...register(field.name)}
                  className="search-input full-width dynamic-input"
                  placeholder={`Enter ${formatLabel(field.name).toLowerCase()}`}
                />
              )}

              {errors[field.name] && (
                <span className="field-error-text">
                  {errors[field.name]?.message as string}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="form-submit-row">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? "Submitting..." : "Submit Record"}
          </button>
        </div>
      </form>
    </div>
  );
}
