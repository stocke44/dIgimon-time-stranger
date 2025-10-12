import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

// Get the base path from environment or use empty string for local dev
const basePath = process.env.NODE_ENV === 'production' ? '/dIgimon-time-stranger' : '';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-gray-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src={`${basePath}/images/icons/Digivice.png`}
              alt="Digivice Logo"
              width={40}
              height={40}
              className="mr-2"
            />
            <span className="text-xl font-bold text-white">DigimonTS</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            <Link href="/digi-path" className="text-gray-300 hover:text-blue-400 transition">
              Digi Path
            </Link>
            <Link href="/family-tree" className="text-gray-300 hover:text-blue-400 transition">
              Family Tree
            </Link>
            <Link href="/skills" className="text-gray-300 hover:text-blue-400 transition">
              Skills
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-300 hover:bg-gray-800"
            aria-label="Toggle menu"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-2">
              <Link
                href="/digi-path"
                className="text-gray-300 hover:bg-gray-800 px-3 py-2 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Digi Path
              </Link>
              <Link
                href="/family-tree"
                className="text-gray-300 hover:bg-gray-800 px-3 py-2 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Family Tree
              </Link>
              <Link
                href="/skills"
                className="text-gray-300 hover:bg-gray-800 px-3 py-2 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Skills
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}