import { NextRequest, NextResponse } from 'next/server';
import { geminiModel, buildAnalysisPrompt } from '@/lib/gemini';
import { adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { resumeText, targetJob, userId, resumeId } = await req.json();

    if (!resumeText || !userId || !resumeId) {
      return NextResponse.json(
        { error: 'Шаардлагатай мэдээлэл дутуу байна' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY тохируулагдаагүй байна' },
        { status: 500 }
      );
    }

    // Gemini AI шинжилгээ
    const prompt = buildAnalysisPrompt(resumeText, targetJob || '');
    const result = await geminiModel.generateContent(prompt);
    const responseText = result.response.text();

    let analysis;
    try {
      analysis = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', responseText);
      // Markdown blocks-уудыг арилгаж дахин оролдох
      const cleaned = responseText
        .replace(/```json\s*/g, '')
        .replace(/```\s*/g, '')
        .trim();
      try {
        analysis = JSON.parse(cleaned);
      } catch {
        return NextResponse.json(
          { error: 'AI хариуг боловсруулахад алдаа гарлаа' },
          { status: 500 }
        );
      }
    }

    // Бүтэц шалгах
    if (
      typeof analysis.atsScore !== 'number' ||
      !analysis.scores ||
      !Array.isArray(analysis.issues)
    ) {
      return NextResponse.json(
        { error: 'AI хариуны бүтэц алдаатай байна' },
        { status: 500 }
      );
    }

    // Firestore-д хадгалах
    const analysisRef = await adminDb.collection('analyses').add({
      resumeId,
      userId,
      atsScore: analysis.atsScore,
      scores: analysis.scores,
      issues: analysis.issues || [],
      missingSkills: analysis.missingSkills || [],
      suggestions: analysis.suggestions || [],
      strengths: analysis.strengths || [],
      analyzedAt: Timestamp.now(),
    });

    // Resume-д analysisId-г бичих
    await adminDb.collection('resumes').doc(resumeId).update({
      analysisId: analysisRef.id,
    });

    return NextResponse.json({
      success: true,
      analysisId: analysisRef.id,
      analysis,
    });
  } catch (error: any) {
    console.error('Analyze error:', error);
    return NextResponse.json(
      { error: error.message || 'Шинжилгээ хийхэд алдаа гарлаа' },
      { status: 500 }
    );
  }
}
