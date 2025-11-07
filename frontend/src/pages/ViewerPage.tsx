import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { useProject } from '@hooks/useProjects';
import { useSTLFiles } from '@hooks/useSTLFiles';
import STLViewer from '@components/STLViewer';
import STLFileList from '@components/STLFileList';
import ViewerControls from '@components/ViewerControls';
import TransformPanel from '@components/TransformPanel';
import HistoryViewer from '@components/HistoryViewer';
import type { AdjustmentType } from '@types/stl.types';
import { eulerToQuaternion, calculateDelta, normalizeTransform } from '@utils/transform.utils';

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
    adjustSTL,
  } = useSTLFiles(projectId);

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<'transform' | 'history'>('transform');

  // 선택된 파일 객체
  const selectedFile = stlFiles.find((f) => f.stlId === selectedFileId) || null;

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
   * Transform 변경 핸들러
   */
  const handleTransformChange = async (
    type: AdjustmentType,
    axis: 'x' | 'y' | 'z',
    value: number
  ) => {
    if (!selectedFile || !user || !projectId) return;

    const oldTransform = selectedFile.currentTransform;
    let newTransform = { ...oldTransform };
    let deltaValue: any = {};

    // Transform 타입에 따라 업데이트
    if (type === 'Translation') {
      newTransform.translation = {
        ...newTransform.translation,
        [axis]: value,
      };
      deltaValue = { [axis]: value - oldTransform.translation[axis] };
    } else if (type === 'Rotation') {
      // Euler 각도를 Quaternion으로 변환
      const euler = { x: 0, y: 0, z: 0, [axis]: value };
      const quaternion = eulerToQuaternion(euler);
      newTransform.rotation = {
        x: quaternion.x,
        y: quaternion.y,
        z: quaternion.z,
        w: quaternion.w,
      };
      deltaValue = { [axis]: value };
    } else if (type === 'Scale') {
      newTransform.scale = {
        ...newTransform.scale,
        [axis]: value,
      };
      deltaValue = { [axis]: value - oldTransform.scale[axis] };
    }

    // STL 파일 조정 (로그 기록 포함)
    await adjustSTL(
      projectId,
      selectedFile.stlId,
      user.userId,
      type,
      deltaValue,
      newTransform
    );
  };

  /**
   * Transform 리셋 핸들러
   */
  const handleTransformReset = async () => {
    if (!selectedFile || !user || !projectId) return;

    const defaultTransform = {
      translation: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
    };

    // 각 축에 대해 리셋
    await adjustSTL(
      projectId,
      selectedFile.stlId,
      user.userId,
      'Translation',
      { x: -selectedFile.currentTransform.translation.x, y: -selectedFile.currentTransform.translation.y, z: -selectedFile.currentTransform.translation.z },
      defaultTransform
    );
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
        {/* Left Sidebar - STL File List */}
        <aside className="w-64 bg-white border-r border-gray-200 overflow-y-auto flex-shrink-0">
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
        </main>

        {/* Right Sidebar - Transform & History */}
        <aside className="w-80 bg-white border-l border-gray-200 flex-shrink-0 flex flex-col">
          {/* 탭 헤더 */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setRightPanelTab('transform')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'transform'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Transform
            </button>
            <button
              onClick={() => setRightPanelTab('history')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                rightPanelTab === 'history'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              History
            </button>
          </div>

          {/* 탭 콘텐츠 */}
          <div className="flex-1 overflow-y-auto">
            {rightPanelTab === 'transform' ? (
              <div className="p-4">
                <TransformPanel
                  selectedFile={selectedFile}
                  onTransformChange={handleTransformChange}
                  onReset={handleTransformReset}
                />
              </div>
            ) : (
              <HistoryViewer
                stlId={selectedFileId || undefined}
                className="h-full"
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ViewerPage;
