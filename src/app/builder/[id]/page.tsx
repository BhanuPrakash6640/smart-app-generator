import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import DynamicForm from "@/components/DynamicForm";
import DynamicTable from "@/components/DynamicTable";
import AppShell from "@/components/AppShell";
import { generateAppSchema } from "@/lib/ai";
import { AppSchemaValidator } from "@/lib/schema-validator";
import {
  getDetectedEntities,
  getGeneratedForms,
  getGeneratedTables,
  inferBusinessDomain,
} from "@/lib/schema-insights";
import type { Record as RecordModel } from "@prisma/client";

export default async function ProjectBuilder(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await props.params;

  const project = await prisma.project.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
    include: {
      records: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    redirect("/dashboard");
  }

  let schema = null;
  const projectSchema = project.schema as any;

  if (
    projectSchema &&
    typeof projectSchema === "object" &&
    Object.keys(projectSchema).length > 0
  ) {
    schema = projectSchema;
  }

  if (!schema) {
    console.log("Schema missing. Generating via Google Gemini AI...");
    try {
      const rawAiResult = await generateAppSchema(project.prompt);
      const validationResult = AppSchemaValidator.safeParse(rawAiResult);
      if (validationResult.success) {
        schema = validationResult.data;

        await prisma.project.update({
          where: { id: project.id },
          data: { schema: schema as any },
        });
        console.log("Schema successfully generated and saved to DB.");
      } else {
        console.error(
          "Failed to structural validate generated schema:",
          validationResult.error
        );
      }
    } catch (e) {
      console.error("AI generation failed for project:", project.id, e);
    }
  }

  const recordListItems = project.records.map((record: RecordModel) => {
    let parsedData: Record<string, unknown> = {};
    if (typeof record.data === "object" && record.data !== null) {
      parsedData = record.data as Record<string, unknown>;
    }
    return {
      id: record.id,
      ...parsedData,
      createdAt: record.createdAt,
    };
  });

  const businessDomain = inferBusinessDomain(project.prompt, schema);
  const detectedEntities = schema ? getDetectedEntities(schema) : [];
  const generatedForms = schema ? getGeneratedForms(schema) : [];
  const generatedTables = schema ? getGeneratedTables(schema) : [];

  return (
    <AppShell currentProjectId={project.id}>
      <div className="builder-container">
        <div className="builder-header">
          <div>
            <h1>{project.name}</h1>
            <p className="dashboard-subtitle">{project.prompt}</p>
          </div>
          <div className="builder-status-card">
            <span className="records-badge">
              {recordListItems.length} records
            </span>
            <p>
              Schema-driven forms and tables generated from your project
              description.
            </p>
          </div>
        </div>

        <div className="builder-content">
          {!schema ? (
            <div className="empty-state-card">
              <h3>Generating schema</h3>
              <p>
                Application structure is being created. Refresh the page in a
                moment.
              </p>
            </div>
          ) : (
            <div className="builder-stack">
              <section className="analysis-grid">
                <article className="insight-card">
                  <div className="insight-card-header">
                    <h2>Schema Summary</h2>
                    <span className="insight-chip">Active</span>
                  </div>

                  <div className="analysis-columns">
                    <div className="analysis-block">
                      <span className="analysis-label">Forms</span>
                      <strong>{generatedForms.length}</strong>
                    </div>
                    <div className="analysis-block">
                      <span className="analysis-label">Tables</span>
                      <strong>{generatedTables.length}</strong>
                    </div>
                    <div className="analysis-block">
                      <span className="analysis-label">Fields</span>
                      <strong>{schema.fields.length}</strong>
                    </div>
                    <div className="analysis-block">
                      <span className="analysis-label">Status</span>
                      <strong style={{ fontSize: "0.875rem" }}>Ready</strong>
                    </div>
                  </div>
                </article>

                <article className="insight-card">
                  <div className="insight-card-header">
                    <h2>Application Details</h2>
                  </div>

                  <div className="insight-summary">
                    <div className="insight-summary-row">
                      <span>Domain</span>
                      <strong>{businessDomain}</strong>
                    </div>
                    <div className="insight-summary-row">
                      <span>Entities</span>
                      <strong>{detectedEntities.length}</strong>
                    </div>
                    <div className="insight-summary-row">
                      <span>Forms</span>
                      <strong>{generatedForms.length}</strong>
                    </div>
                    <div className="insight-summary-row">
                      <span>Tables</span>
                      <strong>{generatedTables.length}</strong>
                    </div>
                  </div>

                  <div className="analysis-block">
                    <span className="analysis-label">Components</span>
                    <ul className="analysis-checklist">
                      {(detectedEntities.length > 0
                        ? detectedEntities
                        : ["No components detected"]
                      ).map((entity) => (
                        <li key={entity}>{entity}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              </section>

              <DynamicForm projectId={project.id} schema={schema} />
              <section id="records">
                <DynamicTable schema={schema} data={recordListItems} />
              </section>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
