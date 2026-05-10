'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';
import {
  Upload,
  FileText,
  X,
  Briefcase,
  Sparkles,
  CheckCircle,
} from 'lucide-react';

export default function UploadPage() {
  return (
    <ProtectedRoute>
      <UploadContent />
    </ProtectedRoute>
  );
}

function UploadContent() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [targetJob, setTargetJob] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const validExtensions = ['.pdf', '.docx'];
    const fileName = selectedFile.name.toLowerCase();
    const isValidExt = validExtensions.some((ext) => fileName.endsWith(ext));

    if (!validTypes.includes(selectedFile.type) && !isValidExt) {
      toast.error('Зөвхөн PDF эсвэл DOCX файл оруулна уу');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('Файлын хэмжээ 10MB-ээс ихгүй байх ёстой');
      return;
    }

    setFile(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file || !user) return;

    setUploading(true);
    try {
      // Step 1: Текст задлах
      setProgress('CV-ийн текстийг задлаж байна...');
      const extractFormData = new FormData();
      extractFormData.append('file', file);

      const extractRes = await fetch('/api/extract', {
        method: 'POST',
        body: extractFormData,
      });

      if (!extractRes.ok) throw new Error('Текст задлахад алдаа гарлаа');
      const { text } = await extractRes.json();

      if (!text || text.trim().length < 50) {
        throw new Error('CV-ээс текст уншиж чадсангүй. Файлаа шалгана уу');
      }

      // Step 2: Cloudinary-руу upload + Firestore-д хадгалах
      setProgress('Файлыг хадгалж байна...');
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('userId', user.uid);
      uploadFormData.append('extractedText', text);
      uploadFormData.append('targetJob', targetJob);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      if (!uploadRes.ok) throw new Error('Upload хийхэд алдаа гарлаа');
      const { resumeId } = await uploadRes.json();

      // Step 3: Gemini шинжилгээ
      setProgress('AI шинжилгээ хийж байна... (15-30 секунд)');
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: text,
          targetJob,
          userId: user.uid,
          resumeId,
        }),
      });

      if (!analyzeRes.ok) {
        const err = await analyzeRes.json();
        throw new Error(err.error || 'Шинжилгээ хийхэд алдаа гарлаа');
      }

      const { analysisId } = await analyzeRes.json();

      toast.success('Шинжилгээ амжилттай дууслаа!');
      router.push(`/dashboard/${analysisId}`);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Алдаа гарлаа');
    } finally {
      setUploading(false);
      setProgress('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container mx-auto px-6 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">CV шинжилгээ хийх</h1>
          <p className="text-gray-600">
            CV-гээ оруулж, AI-аас дэлгэрэнгүй шинжилгээ авна уу
          </p>
        </div>

        {/* Target job input */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Зорилтот ажлын байр (заавал биш)
          </label>
          <input
            type="text"
            value={targetJob}
            onChange={(e) => setTargetJob(e.target.value)}
            placeholder="Жишээ: Frontend Developer, Маркетингийн менежер..."
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            disabled={uploading}
          />
          <p className="text-xs text-gray-500 mt-2">
            Зорилтот ажилтайгаа холбож шинжилгээ хийвэл илүү тохирсон зөвлөгөө гарна
          </p>
        </div>

        {/* File upload */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            CV файл (PDF эсвэл DOCX)
          </label>

          {!file ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
              }`}
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-gray-700 mb-1">
                Файлаа энд чирж тавиарай
              </p>
              <p className="text-sm text-gray-500">эсвэл дараарай</p>
              <p className="text-xs text-gray-400 mt-4">PDF, DOCX (доод тал нь 10MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                className="hidden"
              />
            </div>
          ) : (
            <div className="border rounded-lg p-4 flex items-center gap-3 bg-blue-50">
              <FileText className="w-10 h-10 text-blue-600" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              {!uploading && (
                <button
                  onClick={() => setFile(null)}
                  className="p-2 text-gray-500 hover:text-red-600 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Progress */}
        {uploading && progress && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <div className="spinner" style={{ width: 24, height: 24 }}></div>
            <p className="text-blue-900 font-medium">{progress}</p>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg shadow-md"
        >
          <Sparkles className="w-5 h-5" />
          {uploading ? 'Шинжилгээ хийж байна...' : 'AI шинжилгээ эхлүүлэх'}
        </button>

        {/* Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-sm p-6 border">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Зөвлөгөө
          </h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li>• PDF форматтай CV ATS системд хамгийн сайн ажилладаг</li>
            <li>• Зургаар CV битгий илгээ — текст задлагдах ёстой</li>
            <li>• Зорилтот ажлаа бичих нь илүү нарийн шинжилгээ өгнө</li>
            <li>• Шинжилгээ 15-30 секунд үргэлжилнэ</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
