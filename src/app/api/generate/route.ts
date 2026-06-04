import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateAppSchema } from "@/lib/ai";
import { AppSchemaValidator } from "@/lib/schema-validator";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, prompt } = await request.json();

    if (!projectId || !prompt) {
      return NextResponse.json(
        { error: "projectId and prompt are required parameters" },
        { status: 400 }
      );
    }

    // Verify ownership of project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found or unauthorized" },
        { status: 404 }
      );
    }

    // Attempt AI Generation
    let rawAiResult;
    try {
      rawAiResult = await generateAppSchema(prompt);
    } catch (apiError) {
      console.error("AI Generation failed:", apiError);
      return NextResponse.json(
        {
          error:
            "AI Schema Generation failed. Please verify your GEMINI_API_KEY environment variable.",
        },
        { status: 502 }
      );
    }

    // Structurally Validate the Result 
    const validationResult = AppSchemaValidator.safeParse(rawAiResult);
    if (!validationResult.success) {
      console.error("AI response validation failed:", validationResult.error);
      return NextResponse.json(
        {
          error: "AI produced an invalid schema structure.",
          details: validationResult.error.issues,
        },
        { status: 422 }
      );
    }

    const validSchema = validationResult.data;

    // Securely update the Project mapping the JSON to its respective property
    // We explicitly avoid raw db SQL schema generation per user request
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        schema: validSchema as any, // Persisting as PostgreSQL JSON mapping
      },
    });

    return NextResponse.json(
      { success: true, schema: validSchema, project: updatedProject },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/generate error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during AI generation." },
      { status: 500 }
    );
  }
}