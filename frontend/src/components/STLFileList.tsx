import { useState } from 'react';
import type { STLFile } from '@types/stl.types';

interface STLFileListProps {
  stlFiles: STLFile[];
  onToggleVisibility: (stlId: string, visibility: boolean) => void;
  onDeleteFile?: (stlId: string) => void;
  onSelectFile?: (stlId: string) => void;
  selectedFileId?: string;
  className?: string;
}

/**
 * STL 파일 목록 컴포넌트
 * 프로젝트 내 STL 파일 목록 표시 및 가시성 제어
 */
const STLFileList: React.FC<STLFileListProps> = ({
  stlFiles,
  onToggleVisibility,
  onDeleteFile,
  onSelectFile,
  selectedFileId,
  className = '',
}) => {
  const [hoveredFileId, setHoveredFileId] = useState<string | null>(null);

  /**
   * 파일 크기 포맷팅
   */
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  /**
   * 업로드 시간 포맷팅
   */
  const formatUploadTime = (date?: Date): string => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (stlFiles.length === 0) {
    return (
      <div className={`p-4 text-center text-gray-400 ${className}`}>
        No STL files uploaded
      </div>
    );
  }

  return (
    <div className={`overflow-y-auto ${className}`}>
      <div className="space-y-2">
        {stlFiles.map((file) => (
          <div
            key={file.stlId}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              selectedFileId === file.stlId
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 bg-white hover:bg-gray-50'
            }`}
            onClick={() => onSelectFile?.(file.stlId)}
            onMouseEnter={() => setHoveredFileId(file.stlId)}
            onMouseLeave={() => setHoveredFileId(null)}
          >
            <div className="flex items-center justify-between">
              {/* 파일 정보 */}
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                {/* 가시성 체크박스 */}
                <input
                  type="checkbox"
                  checked={file.visibility}
                  onChange={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(file.stlId, e.target.checked);
                  }}
                  className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />

                {/* 파일 이름 및 정보 */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {file.fileName}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatFileSize(file.fileSize)} • {formatUploadTime(file.uploadedAt)}
                  </div>
                </div>
              </div>

              {/* 삭제 버튼 */}
              {onDeleteFile && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete ${file.fileName}?`)) {
                      onDeleteFile(file.stlId);
                    }
                  }}
                  className={`ml-2 p-2 text-red-600 hover:bg-red-50 rounded transition-opacity ${
                    hoveredFileId === file.stlId ? 'opacity-100' : 'opacity-0'
                  }`}
                  title="Delete file"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default STLFileList;
