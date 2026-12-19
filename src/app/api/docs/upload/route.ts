import { NextRequest, NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import { prisma } from "@/lib/prisma";
import { chunkText } from "@/lib/chunker";
import { isErrorResponse, requireSession, errorJson, zodError } from "@/lib/api";
import { documentUploadSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function inferMimeType(fileName: string, declared: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".md")) return "text/markdown";
  if (lower.endsWith(".txt")) return "text/plain";
  return declared;
}

export async function POST(request: NextRequest) {
  const auth = await requireSession(request);
  if (isErrorResponse(auth)) return auth;
  if (!["ADMIN", "MANAGER"].includes(auth.user!.role)) {
    return errorJson(403, "FORBIDDEN", "Only admins and managers can upload documents");
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorJson(400, "VALIDATION_ERROR", "A file is required");
  }

  const extension = file.name.toLowerCase();
  if (
    !extension.endsWith(".pdf") &&
    !extension.endsWith(".md") &&
    !extension.endsWith(".txt")
  ) {
    return errorJson(400, "UNSUPPORTED_FILE", "Only PDF, Markdown, and text files are supported");
  }
  if (file.size > 10 * 1024 * 1024) {
    return errorJson(400, "FILE_TOO_LARGE", "Files must be 10 MB or smaller");
  }

  const getArray = (name: string) => {
    const raw = form.get(name);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(String(raw));
      return Array.isArray(parsed) ? parsed : String(raw).split(",").map((v) => v.trim());
    } catch {
      return String(raw).split(",").map((value) => value.trim()).filter(Boolean);
    }
  };

  const declaredMime =
    inferMimeType(file.name, file.type) ||
    (extension.endsWith(".pdf")
      ? "application/pdf"
      : extension.endsWith(".md")
        ? "text/markdown"
        : "text/plain");

  const metadata = documentUploadSchema.safeParse({
    title: form.get("title") || file.name.replace(/\.[^.]+$/, ""),
    fileName: file.name,
    mimeType: declaredMime,
    visibility: form.get("visibility") || "PUBLIC",
    department: form.get("department") || undefined,
    allowedRoles: getArray("allowedRoles"),
    allowedUserIds: getArray("allowedUserIds"),
  });
  if (!metadata.success) return zodError(metadata.error);

  const buffer = Buffer.from(await file.arrayBuffer());
  let text = "";
  try {
    if (metadata.data.mimeType === "application/pdf") {
      const parser = new PDFParse({ data: new Uint8Array(buffer) });
      const result = await parser.getText();
      text = result.text;
      await parser.destroy();
    } else {
      text = buffer.toString("utf8");
    }
  } catch (error) {
    return errorJson(
      422,
      "TEXT_EXTRACTION_FAILED",
      "The file could not be parsed",
      process.env.NODE_ENV === "development"
        ? { message: error instanceof Error ? error.message : "Unknown error" }
        : undefined,
    );
  }

  const aclTags: string[] = [metadata.data.visibility];
  if (metadata.data.visibility === "DEPT" && metadata.data.department) {
    aclTags.push(metadata.data.department);
  }
  for (const role of metadata.data.allowedRoles) aclTags.push(`ROLE:${role}`);
  for (const userId of metadata.data.allowedUserIds) aclTags.push(`USER:${userId}`);

  const document = await prisma.document.create({
    data: {
      workspaceId: auth.session.workspaceId,
      title: metadata.data.title,
      fileName: metadata.data.fileName,
      mimeType: metadata.data.mimeType,
      visibility: metadata.data.visibility,
      allowedRoles: metadata.data.allowedRoles,
      allowedUserIds: metadata.data.allowedUserIds,
      department: metadata.data.department,
      createdById: auth.user!.id,
    },
  });

  const chunks = chunkText(text);
  if (chunks.length > 0) {
    await prisma.docChunk.createMany({
      data: chunks.map((chunk) => ({
        workspaceId: auth.session.workspaceId,
        documentId: document.id,
        aclTags,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
      })),
    });
  }

  return NextResponse.json(
    {
      document: {
        id: document.id,
        title: document.title,
        fileName: document.fileName,
        visibility: document.visibility,
        department: document.department,
        chunkCount: chunks.length,
      },
    },
    { status: 201 },
  );
}
