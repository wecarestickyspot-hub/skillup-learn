import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const totalUsers = await prisma.user.count();
    const totalQuizzes = await prisma.quizScore.count();
    const totalTopics = await prisma.topic.count();
    const totalBookmarks = await prisma.bookmark.count();
    
    const users = await prisma.user.findMany({
      select: { name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" }
    });

    // CSV format generate kar rahe hain taaki Excel ya Sheets me seedha open ho sake
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "SkillUp LearnDIGITAL VISION INSTITUTE - MONTHLY PERFORMANCE REPORT\n";
    csvContent += `Generated On,${new Date().toLocaleDateString()}\n\n`;
    
    csvContent += "SUMMARY METRICS\n";
    csvContent += `Total Registered Users,${totalUsers}\n`;
    csvContent += `Total Quizzes Completed,${totalQuizzes}\n`;
    csvContent += `Total Topics Published,${totalTopics}\n`;
    csvContent += `Total Bookmarks Saved,${totalBookmarks}\n\n`;

    csvContent += "USER DIRECTORY\n";
    csvContent += "Name,Email,Role,Joined Date\n";
    
    users.forEach(u => {
      csvContent += `"${u.name || 'Unknown'}","${u.email}","${u.role}","${u.createdAt.toISOString().split('T')[0]}"\n`;
    });

    return NextResponse.json({ success: true, csvData: encodeURI(csvContent) });
  } catch (error) {
    console.error("Report Export Error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}