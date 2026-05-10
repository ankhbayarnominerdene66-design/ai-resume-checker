import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('GEMINI_API_KEY тохируулагдаагүй байна!');
}

export const genAI = new GoogleGenerativeAI(apiKey || '');

export const geminiModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    temperature: 0.3,
    maxOutputTokens: 8192,
  },
});

export const buildAnalysisPrompt = (resumeText: string, targetJob: string): string => {
  return `Та бол мэргэжлийн HR шинжээч, ATS (Applicant Tracking System) системийн мэргэжилтэн юм. Доорх CV-г нарийвчлан шинжилж, JSON форматаар хариу буцаа.

═══════════════════════════════════════
CV ТЕКСТ:
"""
${resumeText}
"""

ЗОРИЛТОТ АЖЛЫН БАЙР: ${targetJob || 'Тодорхойгүй (ерөнхий шинжилгээ хий)'}
═══════════════════════════════════════

ШИНЖИЛГЭЭНИЙ ШААРДЛАГА:

1. **ATS Score (0-100):** ATS систем энэ CV-г хэр сайн уншиж, ажил олгогчид хүргэх вэ?
   - 90-100: Маш сайн (бараг бүх ATS дамжина)
   - 70-89: Сайн (ихэнх ATS дамжина)
   - 50-69: Дунд (сайжруулалт хэрэгтэй)
   - 0-49: Муу (томоохон өөрчлөлт хэрэгтэй)

2. **Дэд оноонууд (тус бүр 0-100):**
   - grammar: Зөв бичгийн дүрэм, найруулга
   - keywords: Зорилтот ажилтай холбоотой түлхүүр үг
   - structure: Бүтэц, хэсгүүдийн зохион байгуулалт
   - formatting: Форматлалт, ATS-д ээлтэй эсэх
   - experience: Туршлагын тайлбар, achievements

3. **issues:** Илрүүлсэн алдаа бүрийг тэмдэглэ (хамгийн багадаа 3, ихэдээ 10)
4. **missingSkills:** Зорилтот ажилд хэрэгтэй ч CV-д байхгүй чадварууд (3-7)
5. **suggestions:** Сайжруулах тодорхой зөвлөгөөнүүд (5-10)
6. **strengths:** CV-ийн давуу талууд (3-5)

ЗААВАЛ ДАРААХ JSON БҮТЦЭЭР БУЦАА (markdown КОДНЫ БЛОК БҮҮ ХЭРЭГЛЭ):

{
  "atsScore": <0-100 хооронд бүхэл тоо>,
  "scores": {
    "grammar": <0-100>,
    "keywords": <0-100>,
    "structure": <0-100>,
    "formatting": <0-100>,
    "experience": <0-100>
  },
  "issues": [
    {
      "type": "grammar" | "formatting" | "content" | "ats",
      "severity": "high" | "medium" | "low",
      "message": "Алдааны тайлбар (монгол хэлээр)",
      "location": "Алдаа гарсан хэсэг"
    }
  ],
  "missingSkills": [
    {
      "skill": "Ур чадварын нэр",
      "importance": "critical" | "important" | "nice-to-have",
      "reason": "Яагаад хэрэгтэй вэ (монголоор)"
    }
  ],
  "suggestions": [
    {
      "category": "content" | "format" | "keywords" | "experience",
      "priority": "high" | "medium" | "low",
      "suggestion": "Тодорхой зөвлөгөө (монгол хэлээр)"
    }
  ],
  "strengths": [
    "Давуу талын тайлбар (монголоор)"
  ]
}

ЧУХАЛ: Бүх текст монгол хэлээр байх ёстой. Зөвхөн enum утгууд (severity, importance, priority, type, category) англиар байна.`;
};
