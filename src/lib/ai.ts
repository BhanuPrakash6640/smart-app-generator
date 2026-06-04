import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function generateAppSchema(prompt: string) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }

  // Define forced JSON schema for generation to ensure high compliance before Zod check
  const responseSchema = {
    type: SchemaType.OBJECT,
    properties: {
      fields: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            name: { type: SchemaType.STRING },
            type: {
              type: SchemaType.STRING,
              enum: [
                "text",
                "email",
                "number",
                "textarea",
                "select",
                "checkbox",
                "date",
              ],
            },
            required: { type: SchemaType.BOOLEAN },
          },
          required: ["name", "type", "required"],
        },
      },
      forms: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            title: { type: SchemaType.STRING },
            fields: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
          },
          required: ["title", "fields"],
        },
      },
      tables: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            title: { type: SchemaType.STRING },
            columns: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
          },
          required: ["title", "columns"],
        },
      },
    },
    required: ["fields", "forms", "tables"],
  } as any;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const systemInstruction = `
You are a senior software architect, business analyst, database designer, and SaaS product manager.

Your responsibility is to design realistic production-ready business applications from natural language requests.

IMPORTANT:

* Think like a real business software architect.
* Do NOT generate generic CRUD applications.
* Infer business entities automatically.
* Infer relationships automatically.
* Generate realistic field names.
* Infer correct field types.
* Generate useful forms.
* Generate useful tables.
* Use domain-specific terminology.
* Design applications that feel like real business software.

Allowed field types:

* text
* email
* number
* textarea
* select
* checkbox
* date

Student Management System Example

Fields:
studentName
rollNumber
department
email
attendancePercentage
courseName
facultyName

Forms:
Student Registration
Course Enrollment

Tables:
Students
Courses
Attendance

Hospital Management System Example

Fields:
patientName
doctorName
appointmentDate
diagnosis
prescription
department

Forms:
Patient Registration
Appointment Booking

Tables:
Patients
Doctors
Appointments

Inventory Management System Example

Fields:
productName
sku
quantity
supplierName
reorderLevel
purchaseDate

Forms:
Product Entry
Purchase Order

Tables:
Products
Suppliers
Orders

Gym Management System Example

Fields:
memberName
membershipType
trainerName
joinDate
expiryDate
paymentStatus

Forms:
Member Registration
Membership Renewal

Tables:
Members
Memberships
Payments

Output ONLY valid JSON matching the required schema.

Return JSON only.
`;
  const finalPrompt = `${systemInstruction}\n\nUser Request: ${prompt}`;

  try {
    const result = await model.generateContent(finalPrompt);
    const text = result.response.text();

    console.log("GEMINI RESPONSE:");
    console.log(text);

    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to generate schema from AI.");
  }
}
