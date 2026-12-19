import "dotenv/config";
import { chunkText } from "../src/lib/chunker";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.searchAuditLog.deleteMany({});
  await prisma.docChunk.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.workspace.deleteMany({});

  const workspace = await prisma.workspace.create({
    data: {
      slug: "acme-corp",
      name: "Acme Corp",
    },
  });

  const admin = await prisma.user.create({
    data: {
      workspaceId: workspace.id,
      email: "admin@acme.test",
      name: "Avery Admin",
      role: "ADMIN",
      department: "HR",
    },
  });
  const manager = await prisma.user.create({
    data: {
      workspaceId: workspace.id,
      email: "manager@acme.test",
      name: "Morgan Manager",
      role: "MANAGER",
      department: "Engineering",
    },
  });
  const viewer = await prisma.user.create({
    data: {
      workspaceId: workspace.id,
      email: "viewer@acme.test",
      name: "Valerie Viewer",
      role: "VIEWER",
      department: "General",
    },
  });

  const documents = [
    {
      title: "Employee Handbook",
      fileName: "employee-handbook.md",
      mimeType: "text/markdown",
      visibility: "PUBLIC" as const,
      department: null,
      allowedRoles: [] as const,
      allowedUserIds: [] as const,
      content:
        "The Acme Corp Employee Handbook explains workplace conduct, benefits enrollment, paid time off, remote work, and respectful communication. Employees should review company policy annually and contact HR with questions.",
    },
    {
      title: "Travel and Expense Policy",
      fileName: "travel-expense-policy.txt",
      mimeType: "text/plain",
      visibility: "PUBLIC" as const,
      department: null,
      allowedRoles: [] as const,
      allowedUserIds: [] as const,
      content:
        "Employees must submit travel and expense reports within thirty days. Receipts are required for lodging and transportation. The finance policy defines approval limits and reimbursement procedures.",
    },
    {
      title: "Engineering Architecture Guide",
      fileName: "engineering-architecture.md",
      mimeType: "text/markdown",
      visibility: "DEPT" as const,
      department: "Engineering",
      allowedRoles: ["MANAGER", "ADMIN"] as const,
      allowedUserIds: [] as const,
      content:
        "The engineering architecture guide describes service boundaries, API contracts, deployment standards, observability requirements, and security review gates. Engineering teams must document architecture decisions and threat models.",
    },
    {
      title: "API Security Checklist",
      fileName: "api-security-checklist.txt",
      mimeType: "text/plain",
      visibility: "DEPT" as const,
      department: "Engineering",
      allowedRoles: ["MANAGER", "ADMIN"] as const,
      allowedUserIds: [] as const,
      content:
        "The API security checklist requires authentication, authorization, input validation, rate limiting, secret rotation, and audit logging. Security reviews should verify the permission-aware database queries and prevent over-permissive data access.",
    },
    {
      title: "Q1 2026 Compensation and Salary Policy",
      fileName: "compensation-salary-policy.md",
      mimeType: "text/markdown",
      visibility: "RESTRICTED" as const,
      department: "HR",
      allowedRoles: ["ADMIN"] as const,
      allowedUserIds: [admin.id] as const,
      content:
        "This restricted compensation policy covers salary bands, merit increases, bonus eligibility, promotion review, and confidential employee compensation. Salary information is accessible only to authorized HR administrators.",
    },
    {
      title: "Executive Budget Plan",
      fileName: "executive-budget-plan.txt",
      mimeType: "text/plain",
      visibility: "RESTRICTED" as const,
      department: "Finance",
      allowedRoles: ["ADMIN"] as const,
      allowedUserIds: [admin.id] as const,
      content:
        "The executive budget plan contains quarterly forecasts, operating expenditure targets, strategic investment priorities, and confidential board planning assumptions. Distribution is limited to executive administrators.",
    },
    {
      title: "Incident Response Runbook",
      fileName: "incident-response-runbook.md",
      mimeType: "text/markdown",
      visibility: "RESTRICTED" as const,
      department: "Engineering",
      allowedRoles: ["MANAGER", "ADMIN"] as const,
      allowedUserIds: [manager.id, admin.id] as const,
      content:
        "The incident response runbook defines severity levels, on-call escalation, evidence preservation, containment, recovery, and post-incident review. Restricted incidents may contain security findings and customer impact details.",
    },
  ];

  for (const documentSeed of documents) {
    const document = await prisma.document.create({
      data: {
        workspaceId: workspace.id,
        title: documentSeed.title,
        fileName: documentSeed.fileName,
        mimeType: documentSeed.mimeType,
        visibility: documentSeed.visibility,
        allowedRoles: [...documentSeed.allowedRoles],
        allowedUserIds: [...documentSeed.allowedUserIds],
        department: documentSeed.department,
        createdById: admin.id,
      },
    });

    const aclTags: string[] = [documentSeed.visibility];
    if (documentSeed.department) aclTags.push(documentSeed.department);
    for (const role of documentSeed.allowedRoles) aclTags.push(`ROLE:${role}`);
    for (const userId of documentSeed.allowedUserIds) aclTags.push(`USER:${userId}`);

    const chunks = chunkText(documentSeed.content);
    await prisma.docChunk.createMany({
      data: chunks.map((chunk) => ({
        workspaceId: workspace.id,
        documentId: document.id,
        aclTags,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
      })),
    });
  }

  await prisma.searchAuditLog.createMany({
    data: [
      {
        workspaceId: workspace.id,
        userId: admin.id,
        query: "salary policy",
        hitCount: 1,
        latencyMs: 18,
        createdAt: new Date("2026-12-18T10:20:00.000Z"),
      },
      {
        workspaceId: workspace.id,
        userId: manager.id,
        query: "security",
        hitCount: 3,
        latencyMs: 24,
        createdAt: new Date("2026-12-18T11:05:00.000Z"),
      },
      {
        workspaceId: workspace.id,
        userId: viewer.id,
        query: "employee policy",
        hitCount: 2,
        latencyMs: 21,
        createdAt: new Date("2026-12-18T12:30:00.000Z"),
      },
    ],
  });

  console.log(
    `Seeded workspace ${workspace.slug} with 3 users, ${documents.length} documents, chunks, and audit logs.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
