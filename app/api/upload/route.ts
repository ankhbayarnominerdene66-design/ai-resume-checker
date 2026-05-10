import { NextRequest, NextResponse } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const userId = formData.get('userId') as string;
    const extractedText = formData.get('extractedText') as string;
    const targetJob = (formData.get('targetJob') as string) || '';

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'Шаардлагатай мэдээлэл дутуу байна' },
        { status: 400 }
      );
    }

    // Cloudinary-руу upload хийх
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { url, publicId } = await uploadToCloudinary(buffer, file.name);

    // Firestore-д хадгалах
    const resumeDoc = await adminDb.collection('resumes').add({
      userId,
      fileName: file.name,
      cloudinaryUrl: url,
      cloudinaryPublicId: publicId,
      extractedText,
      targetJob,
      uploadedAt: Timestamp.now(),
    });

    return NextResponse.json({
      success: true,
      resumeId: resumeDoc.id,
      cloudinaryUrl: url,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Upload хийхэд алдаа гарлаа' },
      { status: 500 }
    );
  }
}
