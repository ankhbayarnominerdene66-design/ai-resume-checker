'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import {
  ArrowLeft,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Lightbulb,
  Award,
  XCircle,
  TrendingUp,
  FileText,
  ExternalLink,
} from 'lucide-react';

interface Analysis {
  resumeId: string;
  userId: string;
  atsScore: number;
  scores: {
    grammar: number;
    keywords: number;
    structure: number;
    formatting: number;
    experience: number;
  };
  issues: Array<{
    type: string;
    severity: string;
    message: string;
    location: string;
  }>;
  missingSkills: Array<{
    skill: string;
    importance: string;
    reason: string;
  }>;
  suggestions: Array<{
    category: string;
    priority: string;
    suggestion: string;
  }>;
  strengths: string[];
}

interface Resume {
  fileName: string;
  cloudinaryUrl: string;
  targetJob: string;
  uploadedAt: any;
}

export default function AnalysisDetailPage() {
  return (
    <ProtectedRoute>
      <AnalysisContent />
    </ProtectedRoute>
  );
}

function AnalysisContent() {
  const params = useParams();
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !params?.id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const analysisId = params.id as string;
        console.log('[Analysis] Fetching:', analysisId);

        const analysisDoc = await getDoc(doc(db, 'analyses', analysisId));

        if (!analysisDoc.exists()) {
          console.error('[Analysis] Document does not exist');
          setError('Шинжилгээ олдсонгүй. Магадгүй устгагдсан байна.');
          setLoading(false);
          return;
        }

        const data = analysisDoc.data() as Analysis;
        console.log('[Analysis] Data loaded:', data);

        if (data.userId !== user.uid) {
          console.error('[Analysis] User mismatch:', data.userId, user.uid);
          setError('Та энэ шинжилгээг харах эрхгүй');
          setLoading(false);
          return;
        }

        // Default values нэмэх
        const safeAnalysis: Analysis = {
          resumeId: data.resumeId || '',
          userId: data.userId,
          atsScore: typeof data.atsScore === 'number' ? data.atsScore : 0,
          scores: data.scores || {
            grammar: 0,
            keywords: 0,
            structure: 0,
            formatting: 0,
            experience: 0,
          },
          issues: Array.isArray(data.issues) ? data.issues : [],
          missingSkills: Array.isArray(data.missingSkills) ? data.missingSkills : [],
          suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
          strengths: Array.isArray(data.strengths) ? data.strengths : [],
        };

        setAnalysis(safeAnalysis);

        if (data.resumeId) {
          try {
            const resumeDoc = await getDoc(doc(db, 'resumes', data.resumeId));
            if (resumeDoc.exists()) {
              setResume(resumeDoc.data() as Resume);
            }
          } catch (e) {
            console.error('[Analysis] Resume fetch error:', e);
          }
        }
      } catch (err: any) {
        console.error('[Analysis] Fetch error:', err);
        setError(err.message || 'Өгөгдөл ачаалахад алдаа гарлаа');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, params?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="spinner mb-4"></div>
          <p className="text-gray-600">Шинжилгээ ачаалж байна...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-6 py-20 max-w-md text-center">
          <AlertTriangle className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Алдаа гарлаа</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Хяналтын самбар руу буцах
          </Link>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-6 py-20 text-center">
          <p className="text-gray-600">Өгөгдөл олдсонгүй</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container mx-auto px-6 py-8 max-w-5xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Буцах
        </Link>

        {resume && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
            <div className="flex items-center gap-4 flex-wrap">
              <FileText className="w-10 h-10 text-blue-600" />
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold truncate">{resume.fileName}</h1>
                {resume.targetJob && (
                  <p className="text-gray-600 text-sm mt-1">
                    Зорилтот ажил: {resume.targetJob}
                  </p>
                )}
              </div>
              {resume.cloudinaryUrl && (
                <a
                  href={resume.cloudinaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  Файл нээх
                </a>
              )}
            </div>
          </div>
        )}

        <ATSScoreHero score={analysis.atsScore} />
        <ScoresGrid scores={analysis.scores} />

        {analysis.strengths.length > 0 && (
          <Section
            icon={<Award className="w-5 h-5 text-green-600" />}
            title="Давуу талууд"
          >
            <div className="grid md:grid-cols-2 gap-3">
              {analysis.strengths.map((strength, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 bg-green-50 p-4 rounded-lg border border-green-100"
                >
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-800">{strength}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {analysis.issues.length > 0 && (
          <Section
            icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
            title={`Илрүүлсэн алдаанууд (${analysis.issues.length})`}
          >
            <div className="space-y-3">
              {analysis.issues.map((issue, i) => (
                <IssueCard key={i} issue={issue} />
              ))}
            </div>
          </Section>
        )}

        {analysis.missingSkills.length > 0 && (
          <Section
            icon={<TrendingUp className="w-5 h-5 text-orange-600" />}
            title={`Дутуу ур чадварууд (${analysis.missingSkills.length})`}
          >
            <div className="space-y-3">
              {analysis.missingSkills.map((skill, i) => (
                <SkillCard key={i} skill={skill} />
              ))}
            </div>
          </Section>
        )}

        {analysis.suggestions.length > 0 && (
          <Section
            icon={<Lightbulb className="w-5 h-5 text-blue-600" />}
            title={`Сайжруулах зөвлөгөө (${analysis.suggestions.length})`}
          >
            <div className="space-y-3">
              {analysis.suggestions.map((suggestion, i) => (
                <SuggestionCard key={i} suggestion={suggestion} />
              ))}
            </div>
          </Section>
        )}

        <div className="flex gap-4 mt-8">
          <Link
            href="/upload"
            className="flex-1 bg-blue-600 text-white text-center py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Шинэ CV оруулах
          </Link>
          <Link
            href="/dashboard"
            className="flex-1 bg-white border text-center py-3 rounded-lg hover:bg-gray-50 transition font-semibold"
          >
            Хяналтын самбар
          </Link>
        </div>
      </main>
    </div>
  );
}

function ATSScoreHero({ score }: { score: number }) {
  const getGradient = () => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-rose-600';
  };

  const getLevel = () => {
    if (score >= 90) return 'Маш сайн';
    if (score >= 75) return 'Сайн';
    if (score >= 60) return 'Дунд';
    if (score >= 40) return 'Сул';
    return 'Маш сул';
  };

  const getDescription = () => {
    if (score >= 80) return 'Таны CV ATS системд маш сайн дамжих магадлалтай.';
    if (score >= 60) return 'Таны CV сайн боловч сайжруулалт хэрэгтэй.';
    return 'Таны CV-д томоохон сайжруулалт хэрэгтэй байна.';
  };

  return (
    <div
      className={`bg-gradient-to-br ${getGradient()} rounded-2xl shadow-lg p-8 mb-6 text-white`}
    >
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div>
          <p className="text-sm font-medium opacity-90 mb-1">ATS оноо</p>
          <h2 className="text-5xl font-bold mb-2">
            {score}
            <span className="text-2xl opacity-75">/100</span>
          </h2>
          <p className="text-xl font-semibold">{getLevel()}</p>
          <p className="text-sm opacity-90 mt-2 max-w-md">{getDescription()}</p>
        </div>

        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="white"
              strokeWidth="12"
              fill="none"
              strokeDasharray={`${(score / 100) * 351.86} 351.86`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold">
            {score}%
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoresGrid({ scores }: { scores: Analysis['scores'] }) {
  const items = [
    { key: 'grammar', label: 'Найруулга', value: scores.grammar },
    { key: 'keywords', label: 'Түлхүүр үг', value: scores.keywords },
    { key: 'structure', label: 'Бүтэц', value: scores.structure },
    { key: 'formatting', label: 'Формат', value: scores.formatting },
    { key: 'experience', label: 'Туршлага', value: scores.experience },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
      <h3 className="text-lg font-semibold mb-4">Дэд оноонууд</h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {items.map((item) => (
          <ScoreBar key={item.key} label={item.label} value={item.value} />
        ))}
      </div>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const getColor = () => {
    if (value >= 80) return 'bg-green-500';
    if (value >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm text-gray-700">{label}</span>
        <span className="text-sm font-bold">{value}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${getColor()} transition-all`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function IssueCard({
  issue,
}: {
  issue: { type: string; severity: string; message: string; location: string };
}) {
  const getSeverityIcon = () => {
    if (issue.severity === 'high') return <XCircle className="w-5 h-5 text-red-600" />;
    if (issue.severity === 'medium')
      return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <Info className="w-5 h-5 text-blue-600" />;
  };

  const getSeverityBg = () => {
    if (issue.severity === 'high') return 'bg-red-50 border-red-200';
    if (issue.severity === 'medium') return 'bg-yellow-50 border-yellow-200';
    return 'bg-blue-50 border-blue-200';
  };

  const getSeverityLabel = () => {
    if (issue.severity === 'high') return 'Өндөр';
    if (issue.severity === 'medium') return 'Дунд';
    return 'Бага';
  };

  const getTypeLabel = () => {
    const map: Record<string, string> = {
      grammar: 'Найруулга',
      formatting: 'Формат',
      content: 'Агуулга',
      ats: 'ATS',
    };
    return map[issue.type] || issue.type;
  };

  return (
    <div className={`p-4 rounded-lg border ${getSeverityBg()}`}>
      <div className="flex items-start gap-3">
        {getSeverityIcon()}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-semibold px-2 py-0.5 bg-white rounded">
              {getTypeLabel()}
            </span>
            <span className="text-xs text-gray-600">
              Зэрэг: {getSeverityLabel()}
            </span>
          </div>
          <p className="text-gray-900 font-medium">{issue.message}</p>
          {issue.location && (
            <p className="text-sm text-gray-600 mt-1">
              <strong>Байршил:</strong> {issue.location}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function SkillCard({
  skill,
}: {
  skill: { skill: string; importance: string; reason: string };
}) {
  const getImportanceLabel = () => {
    const map: Record<string, string> = {
      critical: 'Маш чухал',
      important: 'Чухал',
      'nice-to-have': 'Сайн талтай',
    };
    return map[skill.importance] || skill.importance;
  };

  const getImportanceColor = () => {
    if (skill.importance === 'critical') return 'bg-red-100 text-red-700';
    if (skill.importance === 'important') return 'bg-orange-100 text-orange-700';
    return 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="p-4 rounded-lg border bg-orange-50 border-orange-100">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <h4 className="font-bold text-gray-900">{skill.skill}</h4>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded ${getImportanceColor()}`}
        >
          {getImportanceLabel()}
        </span>
      </div>
      <p className="text-sm text-gray-700">{skill.reason}</p>
    </div>
  );
}

function SuggestionCard({
  suggestion,
}: {
  suggestion: { category: string; priority: string; suggestion: string };
}) {
  const getPriorityLabel = () => {
    const map: Record<string, string> = {
      high: 'Өндөр',
      medium: 'Дунд',
      low: 'Бага',
    };
    return map[suggestion.priority] || suggestion.priority;
  };

  const getPriorityColor = () => {
    if (suggestion.priority === 'high') return 'bg-red-100 text-red-700';
    if (suggestion.priority === 'medium') return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  const getCategoryLabel = () => {
    const map: Record<string, string> = {
      content: 'Агуулга',
      format: 'Формат',
      keywords: 'Түлхүүр үг',
      experience: 'Туршлага',
    };
    return map[suggestion.category] || suggestion.category;
  };

  return (
    <div className="p-4 rounded-lg border bg-blue-50 border-blue-100">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className="text-xs font-semibold px-2 py-0.5 bg-white rounded">
          {getCategoryLabel()}
        </span>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded ${getPriorityColor()}`}
        >
          Эрэмбэ: {getPriorityLabel()}
        </span>
      </div>
      <p className="text-gray-800">{suggestion.suggestion}</p>
    </div>
  );
}
