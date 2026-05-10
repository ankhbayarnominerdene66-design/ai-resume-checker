'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { FileText, Brain, Target, Zap, CheckCircle, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <FileText className="w-8 h-8 text-blue-600" />
          <span className="text-xl font-bold text-gray-900">AI Resume Checker</span>
        </div>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-4 py-2 text-gray-700 hover:text-blue-600 transition"
          >
            Нэвтрэх
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Бүртгүүлэх
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          AI ашиглан таны CV-г <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            мэргэжлийн түвшинд
          </span>{' '}
          сайжруул
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
          Gemini 2.5 AI-аар таны CV-г шинжилж, ATS оноо, алдаа, дутуу ур чадвар,
          сайжруулалтын тодорхой зөвлөгөөг авна.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2 text-lg"
          >
            Үнэгүй эхлэх <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 bg-white text-gray-900 border-2 border-gray-200 rounded-lg font-semibold hover:border-blue-600 transition text-lg"
          >
            Нэвтрэх
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Системийн боломжууд</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<Brain className="w-10 h-10 text-blue-600" />}
            title="AI шинжилгээ"
            description="Gemini 2.5 AI таны CV-г бүх талаас нь нарийвчлан шинжилнэ"
          />
          <FeatureCard
            icon={<Target className="w-10 h-10 text-green-600" />}
            title="ATS оноо"
            description="Ажил олгогчдын ATS системд хэр сайн дамжихыг харуулна"
          />
          <FeatureCard
            icon={<Zap className="w-10 h-10 text-yellow-600" />}
            title="Алдаа илрүүлэх"
            description="Найруулга, формат, агуулгын алдаануудыг автоматаар олно"
          />
          <FeatureCard
            icon={<CheckCircle className="w-10 h-10 text-purple-600" />}
            title="Сайжруулах зөвлөгөө"
            description="Тодорхой, хэрэгжүүлэхүйц зөвлөгөө танд өгнө"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Хэрхэн ажилладаг вэ?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <StepCard
            number="1"
            title="CV-гээ оруул"
            description="PDF эсвэл DOCX форматтай CV-гээ upload хий"
          />
          <StepCard
            number="2"
            title="AI шинжилнэ"
            description="Gemini AI секундийн дотор бүх талаар шинжилгээ хийнэ"
          />
          <StepCard
            number="3"
            title="Үр дүнгээ авна"
            description="Дэлгэрэнгүй тайлан, оноо, зөвлөгөө гарна"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Одоо эхлээрэй!</h2>
          <p className="text-xl mb-8 opacity-90">
            Үнэгүй бүртгүүлж, CV-гээ AI-аар шинжлүүлээрэй
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition text-lg"
          >
            Бүртгүүлэх
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 text-center text-gray-600 border-t">
        <p>© 2026 AI Resume Checker. Бүх эрх хуулиар хамгаалагдсан.</p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
