import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_ROWS = 5000; // ✅ FIX 6: Max row limit to prevent server overload

// ✅ FIX 2 & 3: Strict Schema aligned exactly with Frontend validation expectations
const topicRowSchema = z.object({
  title: z.string().trim().min(2, "Title is too short"),
  slug: z.string().trim().min(2, "Slug is too short").toLowerCase(),
  category: z.string().trim().min(2, "Category is too short"),
  // Adjusted field mapping (CSV template should now use 'content')
  content: z.string().trim().optional().default("Content coming soon..."),
  isPublished: z
    .union([z.boolean(), z.string()])
    .transform((val) => val === true || val === "true" || val === "1")
    .default(false),
});

export async function POST(req: NextRequest) {
  try {
    // 🔐 Authorization
    const session = await requireSuperAdmin();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Forbidden. Super Admin access required." }, { status: 403 });
    }
    const adminId = session.user.id;

    // File Extraction
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Server-Side File Validation
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 5MB limit." }, { status: 400 });
    }

    // ✅ FIX 5: Case-insensitive extension check
    const extension = file.name.toLowerCase();
    const isCSV = extension.endsWith(".csv");
    const isJSON = extension.endsWith(".json");

    if (!isCSV && !isJSON) {
      return NextResponse.json({ error: "Invalid file type. Only CSV or JSON allowed." }, { status: 400 });
    }

    // Read File Content
    const text = await file.text();
    let parsedData: unknown[] = []; // ✅ FIX 14: Replaced 'any' with 'unknown'

    // Parse Data (JSON vs CSV)
    if (isJSON) {
      try {
        parsedData = JSON.parse(text);
        if (!Array.isArray(parsedData)) throw new Error();
      } catch {
        return NextResponse.json({ error: "JSON must be an array of valid objects." }, { status: 400 });
      }
    } else if (isCSV) {
      // ✅ FIX 4 & 15: Better CSV Parsing
      const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
      if (lines.length < 2) {
        return NextResponse.json({ error: "CSV file must contain a header and at least one row." }, { status: 400 });
      }

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((v) => v.replace(/^"|"$/g, "").trim());
        const rowObj: Record<string, string> = {};
        headers.forEach((header, index) => { rowObj[header] = values[index]; });
        parsedData.push(rowObj);
      }
    }

    // ✅ FIX 6: Row Limit Check
    if (parsedData.length > MAX_ROWS) {
      return NextResponse.json(
        { error: `Maximum ${MAX_ROWS} rows allowed. You uploaded ${parsedData.length}.` },
        { status: 400 }
      );
    }

    // ✅ FIX 7 & 14: Validate parsed data with row-level error tracking
    const validRows = [];
    const invalidRows = [];

    for (let i = 0; i < parsedData.length; i++) {
      const row = parsedData[i];
      const validation = topicRowSchema.safeParse(row);
      
      if (validation.success) {
        validRows.push(validation.data);
      } else {
        invalidRows.push({
          row: i + 2, // Accounting for index 0 and header row
          errors: validation.error.issues.map((err: any) => `${err.path.join('.')}: ${err.message}`)
        });
      }
    }

    if (validRows.length === 0) {
      return NextResponse.json({ 
        error: "No valid rows found to upload.", 
        invalidRows 
      }, { status: 400 });
    }

    // ✅ FIX 1 & 10: Manual Duplicate Filtering (Safe for SQLite/all DBs)
    const newSlugs = validRows.map(row => row.slug);
    
    const existingTopics = await prisma.topic.findMany({
      where: { slug: { in: newSlugs } },
      select: { slug: true },
    });
    
    const existingSlugs = new Set(existingTopics.map(t => t.slug));
    const uniqueRowsToInsert = validRows.filter(row => !existingSlugs.has(row.slug));
    const duplicateCount = validRows.length - uniqueRowsToInsert.length;

    if (uniqueRowsToInsert.length === 0) {
      return NextResponse.json({ 
        error: "All provided rows are duplicates. No new topics added.",
        skippedDuplicates: duplicateCount,
        invalidRows
      }, { status: 400 });
    }

    // ✅ FIX 8 & 9: Database Transaction & Audit Logging
    const dbResult = await prisma.$transaction(async (tx) => {
      
      // 1. Insert Topics
      const createdTopics = await tx.topic.createMany({
        data: uniqueRowsToInsert,
      });

      // 2. Audit Log (Assuming you have an AuditLog model)
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: "BULK_CREATE_TOPICS",
          details: JSON.stringify({
            fileName: file.name,
            uploaded: uniqueRowsToInsert.length,
            duplicatesSkipped: duplicateCount,
            invalidSkipped: invalidRows.length
          })
        }
      });

      return createdTopics;
    });

    // Success Payload
    return NextResponse.json({ 
      success: true, 
      uploadedCount: dbResult.count,
      skippedErrors: invalidRows.length,
      skippedDuplicates: duplicateCount,
      invalidDetails: invalidRows // Providing explicit reasons to the frontend Admin
    }, { status: 201 });

  } catch (error) {
    console.error("Bulk Upload Error:", error);
    return NextResponse.json({ error: "Internal server error during bulk upload." }, { status: 500 });
  }
}