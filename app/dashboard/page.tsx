'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from 'firebase/firestore';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import {
  Upload,
  FileText,
  TrendingUp,
  Calendar,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

interface ResumeWithAnalysis {
  id: string;
  fileName: string;
  targetJob: string;
  uploadedAt: Date;
  analysisId?: string;
  atsScore?: number;
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<ResumeWithAnalysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchResumes = async () => {
      try {
        console.log('[Dashboard] Fetching resumes for user:', user.uid);

        // orderBy-г хасаад client-side дээр sort хийнэ (index хэрэггүй болгох)
        const q = query(
          collection(db, 'resumes'),
          where('userId', '==', user.uid)
        );
        const snapshot = await getDocs(q);
        console.log('[Dashboard] Found', snapshot.size, 'resumes');

        const resumesData = await Promise.all(
          snapshot.docs.map(async (d) => {
            const data = d.data();
            let atsScore: number | undefined;

            if (data.analysisId) {
              try {
                const analysisDoc = await getDoc(
                  doc(db, 'analyses', data.analysisId)
                );
                if (analysisDoc.exists()) {
                  atsScore = analysisDoc.data().atsScore;
                }
              } catch (e) {
                console.error('[Dashboard] Analysis fetch error:', e);
              }
            }

            return {
              id: d.id,
              fileName: data.fileName || 'Файл',
              targetJob: data.targetJob || '',
              uploadedAt: data.uploadedAt?.toDate
                ? data.uploadedAt.toDate()
                : new Date(),
              analysisId: data.analysisId,
              atsScore,
            };
          })
        );

        // Хамгийн шинэ нь дээр гарахаар sort хийх
        resumesData.sort(
          (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()
        );

        setResumes(resumesData);
      } catch (error) {
        console.error('[Dashboard] Fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, [user]);

  const avgScore =
    resumes.filter((r) => r.atsScore !== undefined).length > 0
      ? Math.round(
          resumes
            .filter((r) => r.atsScore !== undefined)
            .reduce((sum, r) => sum + (r.atsScore || 0), 0) /
            resumes.filter((r) => r.atsScore !== undefined).length
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Хяналтын самбар</h1>
            <p className="text-gray-600">
              Сайн байна уу, {user?.displayName || user?.email?.split('@')[0]}!
            </p>
          </div>
          <Link
            href="/upload"
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md"
          >
            <Upload className="w-5 h-5" />
            Шинэ CV оруулах
          </Link>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<FileText className="w-6 h-6 text-blue-600" />}
            label="Нийт CV"
            value={resumes.length.toString()}
            bgColor="bg-blue-50"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-green-600" />}
            label="Дундаж ATS оноо"
            value={avgScore > 0 ? `${avgScore}/100` : '—'}
            bgColor="bg-green-50"
          />
          <StatCard
            icon={<Calendar className="w-6 h-6 text-purple-600" />}
            label="Сүүлийн шинжилгээ"
            value={
              resumes.length > 0
                ? resumes[0].uploadedAt.toLocaleDateString('mn-MN')
                : '—'
            }
            bgColor="bg-purple-50"
          />
        </div>

        {/* Resumes list */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Миний CV-нүүд</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="spinner mx-auto"></div>
              <p className="mt-4 text-gray-600">Ачаалж байна...</p>
            </div>
          ) : resumes.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 mb-4">
                Та одоогоор нэг ч CV оруулаагүй байна
              </p>
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Upload className="w-4 h-4" />
                Эхний CV-гээ оруулах
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="p-6 hover:bg-gray-50 transition flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {resume.fileName}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span>{resume.uploadedAt.toLocaleDateString('mn-MN')}</span>
                      {resume.targetJob && (
                        <>
                          <span>•</span>
                          <span className="truncate">{resume.targetJob}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {resume.atsScore !== undefined ? (
                    <ScoreBadge score={resume.atsScore} />
                  ) : (
                    <div className="flex items-center gap-1 text-yellow-600 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      Шинжилгээгүй
                    </div>
                  )}

                  {resume.analysisId && (
                    <Link
                      href={`/dashboard/${resume.analysisId}`}
                      className="flex items-center gap-1 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      Үзэх
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  bgColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  bgColor: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 80) return 'bg-green-100 text-green-700';
    if (score >= 60) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className={`px-4 py-2 rounded-full font-bold ${getColor()}`}>
      {score}/100
    </div>
  );
}
