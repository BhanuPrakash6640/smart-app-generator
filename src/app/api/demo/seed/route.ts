import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const DEMO_EMAIL = "demo@smartapp.dev";
const DEMO_PASSWORD = "demo123";
const DEMO_NAME = "Demo User";

interface DemoProject {
  name: string;
  prompt: string;
  schema: {
    fields: Array<{ name: string; type: string; required: boolean }>;
    forms: Array<{ title: string; fields: string[] }>;
    tables: Array<{ title: string; columns: string[] }>;
  };
  records: Array<Record<string, unknown>>;
}

const DEMO_PROJECTS: DemoProject[] = [
  {
    name: "Student Management System",
    prompt:
      "A student management system for a university to track student enrollment, courses, and academic performance.",
    schema: {
      fields: [
        { name: "studentName", type: "text", required: true },
        { name: "rollNumber", type: "text", required: true },
        { name: "department", type: "text", required: true },
        { name: "email", type: "email", required: true },
        { name: "attendancePercentage", type: "number", required: false },
        { name: "courseName", type: "text", required: true },
        { name: "facultyName", type: "text", required: false },
      ],
      forms: [
        {
          title: "Student Registration",
          fields: [
            "studentName",
            "rollNumber",
            "department",
            "email",
            "courseName",
          ],
        },
      ],
      tables: [
        {
          title: "Students",
          columns: [
            "studentName",
            "rollNumber",
            "department",
            "email",
            "attendancePercentage",
          ],
        },
      ],
    },
    records: [
      {
        studentName: "Alice Johnson",
        rollNumber: "CS2024001",
        department: "Computer Science",
        email: "alice.j@university.edu",
        attendancePercentage: 92,
        courseName: "Data Structures",
        facultyName: "Dr. Smith",
      },
      {
        studentName: "Bob Williams",
        rollNumber: "CS2024002",
        department: "Computer Science",
        email: "bob.w@university.edu",
        attendancePercentage: 87,
        courseName: "Algorithms",
        facultyName: "Dr. Johnson",
      },
      {
        studentName: "Carol Davis",
        rollNumber: "EC2024015",
        department: "Electronics",
        email: "carol.d@university.edu",
        attendancePercentage: 95,
        courseName: "Digital Systems",
        facultyName: "Prof. Lee",
      },
    ],
  },
  {
    name: "CRM System",
    prompt:
      "A customer relationship management system to track leads, customers, and sales pipeline.",
    schema: {
      fields: [
        { name: "customerName", type: "text", required: true },
        { name: "companyName", type: "text", required: true },
        { name: "email", type: "email", required: true },
        { name: "phoneNumber", type: "text", required: false },
        { name: "dealValue", type: "number", required: false },
        { name: "status", type: "select", required: true },
        { name: "priorityLead", type: "checkbox", required: false },
      ],
      forms: [
        {
          title: "New Lead Entry",
          fields: [
            "customerName",
            "companyName",
            "email",
            "phoneNumber",
            "dealValue",
            "status",
            "priorityLead",
          ],
        },
      ],
      tables: [
        {
          title: "Sales Pipeline",
          columns: [
            "customerName",
            "companyName",
            "email",
            "dealValue",
            "status",
          ],
        },
      ],
    },
    records: [
      {
        customerName: "Sarah Chen",
        companyName: "TechCorp Inc",
        email: "sarah@techcorp.com",
        phoneNumber: "+1-555-0101",
        dealValue: 45000,
        status: "Qualified",
        priorityLead: true,
      },
      {
        customerName: "Michael Brown",
        companyName: "Retail Solutions",
        email: "michael@retailsolutions.com",
        phoneNumber: "+1-555-0102",
        dealValue: 28000,
        status: "Proposal Sent",
        priorityLead: false,
      },
      {
        customerName: "Emily White",
        companyName: "Healthcare Plus",
        email: "emily@healthcareplus.org",
        phoneNumber: "+1-555-0103",
        dealValue: 72000,
        status: "Negotiation",
        priorityLead: true,
      },
    ],
  },
  {
    name: "Inventory Management System",
    prompt:
      "An inventory management system to track products, stock levels, and supplier information.",
    schema: {
      fields: [
        { name: "productName", type: "text", required: true },
        { name: "sku", type: "text", required: true },
        { name: "quantity", type: "number", required: true },
        { name: "supplierName", type: "text", required: true },
        { name: "reorderLevel", type: "number", required: false },
        { name: "purchaseDate", type: "text", required: false },
      ],
      forms: [
        {
          title: "Product Entry",
          fields: [
            "productName",
            "sku",
            "quantity",
            "supplierName",
            "reorderLevel",
          ],
        },
      ],
      tables: [
        {
          title: "Products",
          columns: [
            "productName",
            "sku",
            "quantity",
            "supplierName",
            "reorderLevel",
          ],
        },
      ],
    },
    records: [
      {
        productName: "Wireless Mouse",
        sku: "WM-001",
        quantity: 150,
        supplierName: "TechSupplies Ltd",
        reorderLevel: 50,
        purchaseDate: "2026-01-15",
      },
      {
        productName: "USB-C Cable",
        sku: "UC-045",
        quantity: 30,
        supplierName: "CableWorld",
        reorderLevel: 100,
        purchaseDate: "2026-02-20",
      },
      {
        productName: "Laptop Stand",
        sku: "LS-012",
        quantity: 75,
        supplierName: "OfficePro",
        reorderLevel: 25,
        purchaseDate: "2026-03-10",
      },
    ],
  },
];

export async function POST() {
  try {
    // Check if demo user already exists
    let demoUser = await prisma.user.findUnique({
      where: { email: DEMO_EMAIL },
    });

    // Create demo user if doesn't exist
    if (!demoUser) {
      const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);
      demoUser = await prisma.user.create({
        data: {
          email: DEMO_EMAIL,
          name: DEMO_NAME,
          password: hashedPassword,
        },
      });
    }

    // Check if demo projects already exist
    const existingProjectCount = await prisma.project.count({
      where: { userId: demoUser.id },
    });

    // Only seed if no projects exist for demo user
    if (existingProjectCount === 0) {
      for (const projectData of DEMO_PROJECTS) {
        const project = await prisma.project.create({
          data: {
            name: projectData.name,
            prompt: projectData.prompt,
            schema: projectData.schema as any,
            userId: demoUser.id,
          },
        });

        // Create sample records for each project
        for (const recordData of projectData.records) {
          await prisma.record.create({
            data: {
              projectId: project.id,
              data: recordData as any,
            },
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Demo seed error:", error);
    return NextResponse.json(
      { error: "Failed to initialize demo" },
      { status: 500 }
    );
  }
}
