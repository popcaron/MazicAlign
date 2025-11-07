import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { useProject } from '@hooks/useProjects';
import { useSTLFiles } from '@hooks/useSTLFiles';
import STLViewer from '@components/STLViewer';
import STLFileList from '@components/STLFileList';
import ViewerControls from '@components/ViewerControls';

/**
 * 3D 뷰어 페이지
 * 프로젝트의 STL 파일 업로드 및 3D 뷰어 표시
 */
const ViewerPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { project, loading: projectLoading } = useProject(projectId);
  const {
    stlFiles,
    loading: filesLoading,
    uploadFile,
    toggleVisibility,
    deleteFile,
  } = useSTLFiles(projectId);

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // 인증되지 않은 경우 로그인 페이지로 리다이렉트
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  /**
   * STL 파일 업로드 핸들러
   */
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length || !user || !projectId) return;

    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // STL 파일만 허용
      if (!file.name.toLowerCase().endsWith('.stl')) {
        alert(`${file.name} is not an STL file`);
        continue;
      }

      await uploadFile(projectId, file, user.userId);
    }

    setUploading(false);
    e.target.value = ''; // 입력 초기화
  };

  /**
   * 뷰어 컨트롤 핸들러들
   */
  const handleZoomIn = () => {
    // TODO: 카메라 줌 인 구현
    console.log('Zoom in');
  };

  const handleZoomOut = () => {
    // TODO: 카메라 줌 아웃 구현
    console.log('Zoom out');
  };

  const handleResetView = () => {
    // TODO: 카메라 뷰 리셋 구현
    console.log('Reset view');
  };

  if (projectLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading project...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 mb-4">Project not found</div>
          <button
            onClick={() => navigate('/projects')}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm z-10">
        <div className="px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/projects')}
                className="text-gray-600 hover:text-gray-800"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{project.projectName}</h1>
                <p className="text-sm text-gray-600">
                  Project Code: <span className="font-mono">{project.projectCode}</span>
                </p>
              </div>
            </div>

            {/* 파일 업로드 버튼 */}
            <div className="flex items-center space-x-4">
              <label className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors cursor-pointer">
                {uploading ? 'Uploading...' : '+ Upload STL'}
                <input
                  type="file"
                  accept=".stl"
                  multiple
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - STL File List */}
        <aside className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">STL Files</h2>
            {filesLoading ? (
              <div className="text-center text-gray-600 py-4">Loading files...</div>
            ) : (
              <STLFileList
                stlFiles={stlFiles}
                onToggleVisibility={toggleVisibility}
                onDeleteFile={deleteFile}
                onSelectFile={setSelectedFileId}
                selectedFileId={selectedFileId || undefined}
              />
            )}
          </div>
        </aside>

        {/* 3D Viewer */}
        <main className="flex-1 relative bg-gray-900">
          <STLViewer
            stlFiles={stlFiles.filter((f) => f.visibility)}
            onMeshSelected={setSelectedFileId}
            className="w-full h-full"
          />

          {/* Viewer Controls */}
          <div className="absolute top-4 right-4">
            <ViewerControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetView={handleResetView}
            />
          </div>

          {/* Info Panel */}
          {selectedFileId && (
            <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Selected File</h3>
              <p className="text-sm text-gray-600">
                {stlFiles.find((f) => f.stlId === selectedFileId)?.fileName}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ViewerPage;
