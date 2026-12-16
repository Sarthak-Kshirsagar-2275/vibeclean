import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, FileCode2, Layers, X } from 'lucide-react';
import { KOTLIN_FILES, type KotlinFileSpec } from '../data/kotlinFiles';

type ActiveScreenRoute = 'album_picker' | 'swipe_deck' | 'trash_review';

interface KotlinCodeDrawerProps {
  isOpen: boolean;
  activeScreen: ActiveScreenRoute;
  onClose: () => void;
}

const KOTLIN_KEYWORDS = new Set([
  'package',
  'import',
  'val',
  'var',
  'fun',
  'class',
  'data',
  'enum',
  'object',
  'if',
  'else',
  'when',
  'return',
  'private',
  'public',
  'override',
  'by',
  'null',
  'true',
  'false',
  'in',
  'is',
  'for',
  'while',
  'const',
  'get',
]);

function highlightKotlinLine(line: string): ReactNode {
  const trimmed = line.trimStart();

  // Highlight TODO comments distinctly in bright amber so MediaStore hooks pop
  if (trimmed.startsWith('// TODO') || trimmed.startsWith('* TODO') || trimmed.includes('// TODO:')) {
    const idx = line.indexOf('// TODO');
    if (idx > 0) {
      return (
        <>
          {highlightCodeFragment(line.slice(0, idx))}
          <span className="text-[#FFAB00] font-medium bg-[#FFAB00]/10 px-1 rounded">
            {line.slice(idx)}
          </span>
        </>
      );
    }
    return (
      <span className="text-[#FFAB00] font-medium bg-[#FFAB00]/10 px-1 rounded">
        {line}
      </span>
    );
  }

  // Regular line comments or block comment lines
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('*/')) {
    return <span className="text-[#6F738E] italic">{line}</span>;
  }

  const inlineCommentIdx = findInlineComment(line);
  if (inlineCommentIdx !== -1) {
    return (
      <>
        {highlightCodeFragment(line.slice(0, inlineCommentIdx))}
        <span className="text-[#6F738E] italic">{line.slice(inlineCommentIdx)}</span>
      </>
    );
  }

  return highlightCodeFragment(line);
}

function findInlineComment(line: string): number {
  let inString = false;
  for (let i = 0; i < line.length - 1; i++) {
    if (line[i] === '"' && line[i - 1] !== '\\') {
      inString = !inString;
    } else if (!inString && line[i] === '/' && line[i + 1] === '/') {
      return i;
    }
  }
  return -1;
}

function highlightCodeFragment(fragment: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const regex = /("(?:[^"\\]|\\.)*")|(@[A-Za-z_][A-Za-z0-9_]*)|(\b[A-Z][A-Za-z0-9_]*\b)|(\b[a-z_][A-Za-z0-9_]*\b)|(\b0x[0-9A-Fa-f]+\b|\b\d+(?:\.\d+)?[fFL]?\b)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(fragment)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(fragment.slice(lastIndex, match.index));
    }
    const [full, strLit, annotation, pascalType, ident, numberLit] = match;
    if (strLit) {
      tokens.push(
        <span key={key++} className="text-[#5EF2A5]">
          {strLit}
        </span>
      );
    } else if (annotation) {
      tokens.push(
        <span key={key++} className="text-[#B692FF] font-semibold">
          {annotation}
        </span>
      );
    } else if (pascalType) {
      tokens.push(
        <span key={key++} className="text-[#7DD3FC]">
          {pascalType}
        </span>
      );
    } else if (ident && KOTLIN_KEYWORDS.has(ident)) {
      tokens.push(
        <span key={key++} className="text-[#FF6B93] font-medium">
          {ident}
        </span>
      );
    } else if (numberLit) {
      tokens.push(
        <span key={key++} className="text-[#FFCC66]">
          {numberLit}
        </span>
      );
    } else {
      tokens.push(full);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < fragment.length) {
    tokens.push(fragment.slice(lastIndex));
  }

  return tokens;
}

export function KotlinCodeDrawer({
  isOpen,
  activeScreen,
  onClose,
}: KotlinCodeDrawerProps) {
  const [selectedFileId, setSelectedFileId] = useState<string>('album_picker');
  const [copiedMode, setCopiedMode] = useState<'file' | 'all' | null>(null);

  // Sync the drawer to the currently open phone screen whenever it opens
  useEffect(() => {
    if (isOpen) {
      const bound = KOTLIN_FILES.find((f) => f.screenBinding === activeScreen);
      if (bound) {
        setSelectedFileId(bound.id);
      }
    }
  }, [isOpen, activeScreen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activeFile: KotlinFileSpec = useMemo(
    () => KOTLIN_FILES.find((f) => f.id === selectedFileId) ?? KOTLIN_FILES[0],
    [selectedFileId]
  );

  const lines = useMemo(() => activeFile.code.split('\n'), [activeFile.code]);
  const todoCount = useMemo(
    () => lines.filter((l) => l.includes('TODO:')).length,
    [lines]
  );

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopiedMode('file');
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handleCopyAll = async () => {
    const bundle = KOTLIN_FILES.map(
      (file) => `// ============================================================\n// File: ${file.packagePath}\n// ============================================================\n\n${file.code}`
    ).join('\n\n');
    try {
      await navigator.clipboard.writeText(bundle);
      setCopiedMode('all');
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs"
          />

          {/* Slide-Over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label="Jetpack Compose Kotlin Code Studio"
            className="fixed inset-y-0 right-0 z-50 w-full max-w-4xl bg-[#0F0F14] border-l border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.85)] flex flex-col"
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <FileCode2 className="w-5 h-5 text-[#7C4DFF] shrink-0" />
                  <h2 className="font-display text-lg font-extrabold text-white truncate">
                    Jetpack Compose Source
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-[#A0A3B8] truncate">
                  Material 3 · Navigation Compose + ViewModel · Ready-to-compile Kotlin
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyAll()}
                  className="px-3.5 py-2 rounded-lg bg-[#1A1A24] border border-white/10 hover:border-white/25 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  {copiedMode === 'all' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00E676]" />
                      <span className="text-[#00E676]">Copied All 7 Files</span>
                    </>
                  ) : (
                    <>
                      <Layers className="w-3.5 h-3.5 text-[#A0A3B8]" />
                      <span>Copy All</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close code drawer"
                  className="w-9 h-9 rounded-lg bg-[#1A1A24] border border-white/10 hover:border-white/25 flex items-center justify-center text-[#A0A3B8] hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* File Tab Bar */}
            <div className="px-6 py-2.5 border-b border-white/8 bg-[#12121A] flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {KOTLIN_FILES.map((file) => {
                const isSelected = file.id === activeFile.id;
                const isCurrentScreen = file.screenBinding === activeScreen;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#7C4DFF] text-white'
                        : 'bg-transparent text-[#A0A3B8] hover:text-white hover:bg-white/6'
                    }`}
                  >
                    <span>{file.fileName}</span>
                    {isCurrentScreen && !isSelected && (
                      <span className="text-[10px] font-sans text-[#00E676]">· active</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* File Sub-bar (Path + Description + Copy/Download) */}
            <div className="px-6 py-3 border-b border-white/8 flex flex-wrap items-center justify-between gap-3 bg-[#15151F] shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#A0A3B8] font-mono truncate">
                  <span className="text-white/90">{activeFile.packagePath}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lines.length} lines</span>
                  {todoCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FFAB00]">
                        {todoCount} MediaStore TODO {todoCount === 1 ? 'hook' : 'hooks'}
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#A0A3B8]">{activeFile.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyFile()}
                  className="px-3 py-1.5 rounded-lg bg-[#1F1F2E] hover:bg-[#28283B] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  {copiedMode === 'file' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00E676]" />
                      <span className="text-[#00E676]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#A0A3B8]" />
                      <span>Copy File</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  className="px-3 py-1.5 rounded-lg bg-[#1F1F2E] hover:bg-[#28283B] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#A0A3B8]" />
                  <span>Download .kt</span>
                </button>
              </div>
            </div>

            {/* Code Viewport */}
            <div className="flex-1 overflow-auto code-scrollbar bg-[#0B0B10] px-4 py-4">
              <pre className="font-mono text-[12.5px] leading-[1.65] text-[#E4E7F5] tabular-nums">
                <code>
                  {lines.map((line, index) => (
                    <div
                      key={index}
                      className="flex hover:bg-white/[0.03] px-2 rounded-sm"
                    >
                      <span className="w-10 pr-4 text-right text-[#4E526B] select-none shrink-0">
                        {index + 1}
                      </span>
                      <span className="whitespace-pre">{highlightKotlinLine(line)}</span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
