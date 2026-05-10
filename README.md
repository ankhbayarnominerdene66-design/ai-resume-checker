# AI Resume шалгагч систем

CV/Resume upload хийхэд AI ашиглан:
- Алдаа шалгах
- ATS (Applicant Tracking System) score гаргах
- Дутуу ур чадвар илрүүлэх
- Сайжруулах зөвлөгөө өгөх

## 🛠 Технологи

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Auth:** Firebase Authentication (Email/Password + Google)
- **Database:** Firestore (NoSQL)
- **File Storage:** Cloudinary
- **AI:** Google Gemini 2.5 Flash
- **PDF/DOCX parsing:** pdf-parse, mammoth

## 📁 Бүтэц

```
ai-resume-checker/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      # Gemini шинжилгээ
│   │   ├── extract/route.ts      # PDF/DOCX → text
│   │   └── upload/route.ts       # Cloudinary upload
│   ├── dashboard/
│   │   ├── [id]/page.tsx         # Шинжилгээний дэлгэрэнгүй
│   │   └── page.tsx              # CV жагсаалт
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── upload/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Landing
├── components/
│   ├── Navbar.tsx
│   └── ProtectedRoute.tsx
├── lib/
│   ├── auth-context.tsx
│   ├── cloudinary.ts
│   ├── firebase-admin.ts
│   ├── firebase.ts
│   └── gemini.ts
├── types/
│   └── index.ts
├── firestore.rules               # Firestore security rules
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── .env.local.example
```

## 🚀 Тохиргоо хийх алхмууд

### 1. Төслийг суулгах

```bash
# zip файлыг задлаад дотор нь орох
cd ai-resume-checker

# packages суулгах
npm install
```

### 2. Firebase project үүсгэх

1. [Firebase Console](https://console.firebase.google.com) руу орох
2. **Add project** → нэр өгөх → үүсгэх
3. Зүүн талын **Authentication** → **Get started**
   - **Email/Password** идэвхжүүлэх
   - **Google** идэвхжүүлэх
4. **Firestore Database** → **Create database**
   - Production mode сонгох
   - Бүс нутаг сонгох (asia-southeast1 эсвэл asia-northeast1)
5. Project settings (⚙️) → **General** хэсэг
   - **Your apps** → **Web app** (`</>`) дарж нэмэх
   - Config-аас `firebaseConfig`-ыг авах → `.env.local`-д бичих
6. Project settings → **Service accounts** → **Generate new private key**
   - JSON файл татагдана
   - Доторх `project_id`, `client_email`, `private_key`-г `.env.local`-д бичих

### 3. Cloudinary бүртгэл үүсгэх

1. [Cloudinary](https://cloudinary.com) → Бүртгэл үүсгэх
2. Dashboard → **Cloud Name**, **API Key**, **API Secret** копидох
3. `.env.local`-д бичих

### 4. Gemini API key авах

1. [Google AI Studio](https://aistudio.google.com/app/apikey) руу орох
2. **Create API key** дарж шинэ key үүсгэх
3. `.env.local`-д `GEMINI_API_KEY=...` гэж бичих

### 5. .env.local файл бэлдэх

`.env.local.example` файлыг хуулж `.env.local` болгож, бүх утгуудаа бөглөнө:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...

GEMINI_API_KEY=...
```

> **Анхаар:** `FIREBASE_PRIVATE_KEY`-ийг JSON файлаас хуулахдаа `\n` тэмдгүүдийг хадгална уу. Хашилт дотор бичнэ.

### 6. Firestore security rules deploy хийх

`firestore.rules` файлыг Firebase Console → **Firestore Database** → **Rules** хэсэгт хуулж тавиад **Publish** дарна.

### 7. Хөгжүүлэлт эхлүүлэх

```bash
npm run dev
```

`http://localhost:3000` дээр нээж шалгана.

## 🎯 Хэрэглэх заавар

1. **Бүртгүүлэх** — Эхлээд бүртгэл үүсгэх (Email эсвэл Google)
2. **CV оруулах** — `Шинэ CV оруулах` товч дарж файлаа upload хийх (PDF эсвэл DOCX)
3. **Зорилтот ажил** — Хүсвэл зорилтот ажлын байраа бичих (илүү нарийн шинжилгээ өгнө)
4. **AI шинжилгээ** — 15-30 секундийн дотор үр дүн гарна
5. **Үр дүн харах** — ATS оноо, алдаа, дутуу ур чадвар, зөвлөгөөг үзэх

## 📊 Firestore өгөгдлийн бүтэц

```
users/{userId}
  ├── name: string
  ├── email: string
  ├── photoURL: string
  └── createdAt: timestamp

resumes/{resumeId}
  ├── userId: string
  ├── fileName: string
  ├── cloudinaryUrl: string
  ├── cloudinaryPublicId: string
  ├── extractedText: string
  ├── targetJob: string
  ├── uploadedAt: timestamp
  └── analysisId: string

analyses/{analysisId}
  ├── resumeId: string
  ├── userId: string
  ├── atsScore: number (0-100)
  ├── scores: { grammar, keywords, structure, formatting, experience }
  ├── issues: [{ type, severity, message, location }]
  ├── missingSkills: [{ skill, importance, reason }]
  ├── suggestions: [{ category, priority, suggestion }]
  ├── strengths: string[]
  └── analyzedAt: timestamp
```

## 🌐 Production deploy (Vercel)

1. GitHub-д төслөө push хийх
2. [Vercel](https://vercel.com) → **New Project** → repo сонгох
3. **Environment variables** хэсэгт `.env.local`-ийн бүх утгуудыг нэмэх
4. **Deploy** дарах

> **Чухал:** Vercel дээр `FIREBASE_PRIVATE_KEY`-ийг бичихдээ хашилт нэмэхгүй, шууд key-г хуулна.

## 🔧 Алдаа засах зөвлөгөө

**"GEMINI_API_KEY тохируулагдаагүй":** `.env.local` файлыг шалгаад dev сервэрээ дахин эхлүүл (`Ctrl+C` → `npm run dev`)

**"PDF parse error":** PDF нь зураг хэлбэрээр scan хийгдсэн бол текст уншихгүй. Текст хэлбэртэй PDF хэрэгтэй.

**"FIREBASE_PRIVATE_KEY алдаа":** `\n` тэмдгүүд хадгалагдсан эсэхийг шалга. `.replace(/\\n/g, '\n')` нь автоматаар засна.

**"Permission denied" (Firestore):** Firestore rules-уудыг `firestore.rules`-аас deploy хийсэн эсэхийг шалга.

## 📝 Бие даалтад зориулсан тэмдэглэл

Энэ систем нь дараах онолын мэдлэгийг хослуулсан:

- **Web programming:** Next.js (React framework), API routes, server-side rendering
- **Cloud services:** Firebase (BaaS), Cloudinary (CDN)
- **AI integration:** LLM (Gemini) API integration, prompt engineering, structured outputs
- **Authentication & Authorization:** Firebase Auth, Firestore security rules
- **NoSQL Database:** Firestore document-based data modeling
- **TypeScript:** Type-safe React development

## 👨‍💻 Зохиогч

University Course Project — CSSW306

## 📄 Лиценз

MIT License — Боловсролын зорилгоор чөлөөтэй ашиглаж болно.
