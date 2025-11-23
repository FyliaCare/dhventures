import { useState, useRef } from 'react';
import { optimizeProductImage, blobToBase64 } from '@/lib/image-optimizer';

interface ImageOptimizerProps {
  onImageOptimized: (optimizedUrl: string, originalFile: File) => void;
  onError?: (error: Error) => void;
  className?: string;
}

export default function ImageOptimizer({ onImageOptimized, onError, className = '' }: ImageOptimizerProps) {
  const [processing, setProcessing] = useState(false);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [optimizedPreview, setOptimizedPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<{
    originalSize: number;
    optimizedSize: number;
    dimensions: { width: number; height: number };
    processingTime: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      onError?.(new Error('Please select an image file'));
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      onError?.(new Error('Image size must be less than 10MB'));
      return;
    }

    setProcessing(true);
    setProgress(10);
    setOriginalPreview(URL.createObjectURL(file));

    try {
      setProgress(30);

      // Optimize image
      const result = await optimizeProductImage(file, {
        removeBackground: true,
        backgroundColor: '#ffffff',
        outputFormat: 'png',
        maxWidth: 2000,
        maxHeight: 2000,
        quality: 0.95,
      });

      setProgress(90);

      setOptimizedPreview(result.optimizedUrl);
      setStats({
        originalSize: file.size,
        optimizedSize: result.size,
        dimensions: result.dimensions,
        processingTime: result.processingTime,
      });

      setProgress(100);

      // Convert optimized blob back to file for upload
      const response = await fetch(result.optimizedUrl);
      const blob = await response.blob();
      const optimizedFile = new File([blob], file.name, { type: 'image/png' });

      onImageOptimized(result.optimizedUrl, optimizedFile);
    } catch (error) {
      console.error('Image optimization error:', error);
      onError?.(error as Error);
    } finally {
      setProcessing(false);
      setProgress(0);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInputRef.current.files = dataTransfer.files;
      fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const resetOptimizer = () => {
    setOriginalPreview(null);
    setOptimizedPreview(null);
    setStats(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className={className}>
      {/* Upload Area */}
      {!originalPreview && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-cyan-500 transition-colors cursor-pointer bg-gradient-to-br from-gray-50 to-white"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="space-y-4">
            <div className="inline-flex p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                AI-Powered Image Optimization
              </h3>
              <p className="text-gray-600 mb-4">
                Upload any product image. We'll automatically remove the background and enhance it!
              </p>
              <p className="text-sm text-gray-500">
                Drag & drop or click to browse • Max 10MB • JPG, PNG, WebP
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Auto background removal</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>White background</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Image optimization</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Processing */}
      {processing && (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="inline-flex p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full mb-4 animate-pulse">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Processing Image...</h3>
          <p className="text-gray-600 mb-4">
            {progress < 40 ? 'Analyzing image...' : progress < 70 ? 'Removing background...' : 'Optimizing quality...'}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">{progress}%</p>
        </div>
      )}

      {/* Comparison View */}
      {optimizedPreview && !processing && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Original */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
                <span className="font-bold">Original</span>
                <span className="text-xs bg-red-500 px-2 py-1 rounded-full">Before</span>
              </div>
              <div className="p-4 bg-gray-100">
                <img src={originalPreview!} alt="Original" className="w-full h-64 object-contain" />
              </div>
              {stats && (
                <div className="px-4 py-3 bg-gray-50 text-sm text-gray-600">
                  <div>Size: {formatBytes(stats.originalSize)}</div>
                </div>
              )}
            </div>

            {/* Optimized */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-cyan-500">
              <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-3 flex items-center justify-between">
                <span className="font-bold">Optimized</span>
                <span className="text-xs bg-green-500 px-2 py-1 rounded-full">✓ After</span>
              </div>
              <div className="p-4 bg-white">
                <img src={optimizedPreview} alt="Optimized" className="w-full h-64 object-contain" />
              </div>
              {stats && (
                <div className="px-4 py-3 bg-cyan-50 text-sm">
                  <div className="text-gray-700">Size: {formatBytes(stats.optimizedSize)}</div>
                  <div className="text-gray-700">Dimensions: {stats.dimensions.width} × {stats.dimensions.height}</div>
                  <div className="text-green-600 font-medium">
                    Processed in {(stats.processingTime / 1000).toFixed(2)}s
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={resetOptimizer}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Upload Different Image
            </button>
            <button
              onClick={() => {
                // Image already sent via onImageOptimized callback
                alert('Optimized image is ready to use!');
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all shadow-lg"
            >
              ✓ Use This Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
