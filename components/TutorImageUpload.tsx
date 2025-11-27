import React, { useState } from 'react';
import { Upload, X, FileImage, FileText, File } from 'lucide-react';

interface ImageUploadProps {
  onImageSelect: (base64: string, fileType?: string, fileName?: string) => void;
  disabled?: boolean;
}

export default function ImageUpload({ onImageSelect, disabled }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileInfo, setFileInfo] = useState<{ type: string; name: string } | null>(null);

  const handleFile = async (file: File) => {
    // 허용된 파일 타입 검증
    const validTypes = [
      'image/',
      'application/pdf',
      'text/plain'
    ];

    const isValid = validTypes.some(type =>
      file.type.startsWith(type) || file.type === type
    );

    if (!isValid) {
      alert('이미지, PDF, TXT 파일만 업로드 가능합니다.');
      return;
    }

    // Base64 변환
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setPreview(base64);
      setFileInfo({ type: file.type, name: file.name });
      onImageSelect(base64, file.type, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const clearImage = () => {
    setPreview(null);
    setFileInfo(null);
    onImageSelect('');
  };

  return (
    <div className="space-y-3">
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center transition-all
            ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <input
            type="file"
            accept="image/*,.pdf,.txt"
            onChange={handleChange}
            disabled={disabled}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 bg-blue-100 rounded-full">
                <FileImage className="text-blue-600" size={32} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 mb-1">
                  문제 사진 또는 자료를 업로드하세요
                </p>
                <p className="text-sm text-gray-600">
                  이미지, PDF, TXT 파일 지원
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  수학, 과학, 영어 등 모든 과목 가능
                </p>
              </div>
            </div>
          </label>
        </div>
      ) : (
        <div className="relative">
          {fileInfo?.type.startsWith('image/') ? (
            <img
              src={preview}
              alt="업로드된 이미지"
              className="w-full max-h-96 object-contain rounded-xl border-2 border-gray-200"
            />
          ) : (
            <div className="p-8 bg-gray-50 border-2 border-gray-200 rounded-xl flex flex-col items-center gap-4">
              {fileInfo?.type === 'application/pdf' ? (
                <FileText className="text-red-600" size={64} />
              ) : (
                <File className="text-blue-600" size={64} />
              )}
              <div className="text-center">
                <p className="font-semibold text-gray-900">{fileInfo?.name}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {fileInfo?.type === 'application/pdf' ? 'PDF 문서' : '텍스트 파일'}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={clearImage}
            className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
          >
            <X size={18} />
          </button>
          <div className="absolute bottom-3 left-3 px-3 py-1 bg-black bg-opacity-70 text-white text-sm rounded-lg">
            ✅ 업로드 완료
          </div>
        </div>
      )}

      {/* 사용 팁 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
          <Upload size={16} />
          💡 사용 팁
        </h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• 📷 이미지: 문제가 명확하게 보이도록 촬영</li>
          <li>• 📄 PDF: 학습 자료, 문제집 페이지 등</li>
          <li>• 📝 TXT: 텍스트로 작성한 질문이나 자료</li>
          <li>• AI가 내용을 분석한 후 엔클레이브 방식으로 힌트를 줍니다</li>
        </ul>
      </div>
    </div>
  );
}

// 사용 예시 컴포넌트
export function ImageUploadDemo() {
  const [image, setImage] = useState('');
  const [fileMetadata, setFileMetadata] = useState<{ type?: string; name?: string }>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState('');

  const handleImageSelect = (base64: string, fileType?: string, fileName?: string) => {
    setImage(base64);
    setFileMetadata({ type: fileType, name: fileName });
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setAnalyzing(true);
    setResult('');

    try {
      const payload: any = { mode: 'intermediate' };

      // 파일 타입에 따라 다른 필드 사용
      if (fileMetadata.type?.startsWith('image/')) {
        payload.image = image;
      } else {
        payload.file = {
          data: image,
          type: fileMetadata.type,
          name: fileMetadata.name
        };
      }

      const response = await fetch('/api/tutor/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      setResult(data.analysis);

    } catch (error) {
      console.error(error);
      setResult('분석 중 오류가 발생했습니다.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          📸 문제 사진 분석
        </h2>
        <p className="text-gray-600">
          문제를 사진으로 찍어 올리면, AI가 분석해서 힌트를 줍니다
        </p>
      </div>

      <ImageUpload
        onImageSelect={setImage}
        disabled={analyzing}
      />

      {image && !result && (
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="w-full py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {analyzing ? '분석 중...' : '문제 분석하기 🔍'}
        </button>
      )}

      {result && (
        <div className="p-6 bg-green-50 border-2 border-green-200 rounded-xl">
          <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
            <span className="text-2xl">🤔</span>
            AI 튜터의 엔클레이브 힌트
          </h3>
          <p className="text-gray-800 whitespace-pre-wrap">
            {result}
          </p>
        </div>
      )}
    </div>
  );
}