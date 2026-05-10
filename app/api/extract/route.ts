import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Файл олдсонгүй' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = file.name.toLowerCase();
    let text = '';

    if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
      // pdf-parse-ийг dynamic-аар импорт хийнэ (server-only)
      const pdfParse = (await import('pdf-parse')).default;
      const data = await pdfParse(buffer);
      text = data.text;
    } else if (
      fileName.endsWith('.docx') ||
      file.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      return NextResponse.json(
        { error: 'Зөвхөн PDF эсвэл DOCX файл дэмжинэ' },
        { status: 400 }
      );
    }

    // Цэвэрлэх
    text = text.replace(/\s+/g, ' ').trim();

    if (!text || text.length < 30) {
      return NextResponse.json(
        { error: 'CV-ээс текст уншиж чадсангүй. Файл зөв уу шалгана уу' },
        { status: 400 }
      );
    }

    return NextResponse.json({ text, length: text.length });
  } catch (error: any) {
    console.error('Extract error:', error);
    return NextResponse.json(
      { error: error.message || 'Текст задлахад алдаа гарлаа' },
      { status: 500 }
    );
  }
}
