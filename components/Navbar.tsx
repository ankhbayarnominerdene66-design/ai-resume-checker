'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { FileText, LogOut, Upload, LayoutDashboard, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Гарлаа');
      router.push('/');
    } catch (error) {
      toast.error('Гарахад алдаа гарлаа');
    }
  };

  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-3 flex justify-between items-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          <FileText className="w-7 h-7 text-blue-600" />
          <span className="text-lg font-bold">AI Resume Checker</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden md:inline">Хяналтын самбар</span>
          </Link>

          <Link
            href="/upload"
            className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden md:inline">CV оруулах</span>
          </Link>

          <div className="flex items-center gap-2 px-3 py-2 border-l">
            {user?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-8 h-8 rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
            )}
            <span className="hidden md:inline text-sm text-gray-700">
              {user?.displayName || user?.email?.split('@')[0]}
            </span>
            <button
              onClick={handleLogout}
              className="ml-2 p-2 text-gray-600 hover:text-red-600 transition"
              title="Гарах"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
