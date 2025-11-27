import React, { useState } from 'react';
import { Upload, X, FileImage } from 'lucide-react';

interface ImageUploadProps {
    onImageSelect: (base64: string) => void;
    disabled?: boolean;
}

export default function ImageUpload({ onImageSelect, disabled }: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);

    const handleFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('이미지 파일만 업로드 가능합니다.');
            return;
        }

        // Base64 변환
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target?.result as string;
            setPreview(base64);
            onImageSelect(base64);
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
                        accept="image/*"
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
                                    문제 사진을 업로드하세요
                                </p>
                                <p className="text-sm text-gray-600">
                                    클릭하거나 드래그해서 추가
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
                    <img
                        src={preview}
                        alt="업로드된 이미지"
                        className="w-full max-h-96 object-contain rounded-xl border-2 border-gray-200"
                    />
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
                    <li>• 문제가 명확하게 보이도록 찍어주세요</li>
                    <li>• 손으로 가리지 말고 전체를 촬영해주세요</li>
                    <li>• AI가 문제를 분석한 후 엔클레이브 방식으로 힌트를 줍니다</li>
                    <li>• 답을 바로 알려주지 않고, 생각하게 만듭니다!</li>
                </ul>
            </div>
        </div>
    );
}
