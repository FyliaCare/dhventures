import React, { useState, useCallback, useRef } from 'react';
import { 
  optimizeProductImageAdvanced, 
  batchOptimizeImages, 
  AI_MODELS, 
  type OptimizationResult, 
  type OptimizationOptions,
  type AIModel 
} from '../lib/image-optimizer';

interface AdvancedImageOptimizerProps {
  onImagesOptimized?: (results: OptimizationResult[]) => void;
  mode?: 'single' | 'batch';
}

export default function AdvancedImageOptimizer({ 
  onImagesOptimized, 
  mode = 'single' 
}: AdvancedImageOptimizerProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [results, setResults] = useState<OptimizationResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState('');
  const [batchProgress, setBatchProgress] = useState<{ [key: number]: number }>({});
  const [selectedModel, setSelectedModel] = useState<AIModel>(AI_MODELS[0]);
  const [options, setOptions] = useState<OptimizationOptions>({
    removeBackground: false,
    autoEnhance: true,
    smartCrop: false,
    sharpen: true,
    upscale: false,
    colorCorrection: true,
    outputFormat: 'png',
    quality: 0.95,
    aiModel: AI_MODELS[0],
  });
  const [dragActive, setDragActive] = useState(false);
  const [showComparison, setShowComparison] = useState(true);
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );

    if (mode === 'single' && files.length > 0) {
      setSelectedFiles([files[0]]);
    } else if (mode === 'batch') {
      setSelectedFiles(files);
    }
  }, [mode]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (mode === 'single' && files.length > 0) {
        setSelectedFiles([files[0]]);
      } else if (mode === 'batch') {
        setSelectedFiles(files);
      }
    }
  };

  const handleOptimize = async () => {
    if (selectedFiles.length === 0) return;

    setIsProcessing(true);
    setResults([]);
    setCurrentProgress(0);
    setCurrentStage('Initializing...');

    try {
      if (mode === 'single') {
        const result = await optimizeProductImageAdvanced(
          selectedFiles[0],
          { ...options, aiModel: selectedModel },
          (progress, stage) => {
            setCurrentProgress(progress);
            setCurrentStage(stage);
          }
        );
        setResults([result]);
        onImagesOptimized?.([result]);
      } else {
        const batchResults = await batchOptimizeImages(
          selectedFiles,
          { ...options, aiModel: selectedModel },
          (fileIndex, progress, stage) => {
            setBatchProgress(prev => ({ ...prev, [fileIndex]: progress }));
            setCurrentStage(`File ${fileIndex + 1}/${selectedFiles.length}: ${stage}`);
            
            // Update overall progress
            const overallProgress = Object.values({ ...batchProgress, [fileIndex]: progress })
              .reduce((sum, p) => sum + p, 0) / selectedFiles.length;
            setCurrentProgress(overallProgress);
          }
        );
        setResults(batchResults);
        onImagesOptimized?.(batchResults);
      }
    } catch (error) {
      console.error('Optimization failed:', error);
      alert('Optimization failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const calculateCompression = (original: File, optimized: number): string => {
    const reduction = ((original.size - optimized) / original.size) * 100;
    return reduction.toFixed(1) + '%';
  };

  return (
    <div className="space-y-6">
      {/* AI Model Selection */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 border border-cyan-500/20">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          AI Processing Engine
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {AI_MODELS.map((model) => (
            <button
              key={model.name}
              onClick={() => setSelectedModel(model)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedModel.name === model.name
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-slate-700 bg-slate-800/50 hover:border-cyan-500/50'
              }`}
            >
              <div className="text-white font-medium text-sm mb-2">{model.name}</div>
              <div className="flex justify-between text-xs">
                <span className="text-cyan-400">Accuracy: {model.accuracy}%</span>
                <span className="text-green-400">Speed: {model.speed}%</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Options */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 border border-cyan-500/20">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Advanced Processing Options
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.autoEnhance}
              onChange={(e) => setOptions({ ...options, autoEnhance: e.target.checked })}
              className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <span className="text-white group-hover:text-cyan-400 transition-colors">
              Auto Enhance
            </span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.smartCrop}
              onChange={(e) => setOptions({ ...options, smartCrop: e.target.checked })}
              className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <span className="text-white group-hover:text-cyan-400 transition-colors">
              Smart Crop
            </span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.sharpen}
              onChange={(e) => setOptions({ ...options, sharpen: e.target.checked })}
              className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <span className="text-white group-hover:text-cyan-400 transition-colors">
              Sharpen Details
            </span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.upscale}
              onChange={(e) => setOptions({ ...options, upscale: e.target.checked })}
              className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <span className="text-white group-hover:text-cyan-400 transition-colors">
              AI Upscale (2x)
            </span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.colorCorrection}
              onChange={(e) => setOptions({ ...options, colorCorrection: e.target.checked })}
              className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
            />
            <span className="text-white group-hover:text-cyan-400 transition-colors">
              Color Correction
            </span>
          </label>
        </div>
      </div>

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
          dragActive
            ? 'border-cyan-500 bg-cyan-500/10'
            : 'border-slate-700 bg-slate-900/50 hover:border-cyan-500/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          accept="image/*"
          multiple={mode === 'batch'}
          className="hidden"
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              {mode === 'batch' ? 'Drop multiple images here' : 'Drop an image here'}
            </h3>
            <p className="text-slate-400 mb-4">
              or click to browse {mode === 'batch' ? '(unlimited files)' : ''}
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20"
            >
              Select {mode === 'batch' ? 'Images' : 'Image'}
            </button>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-700">
            <p className="text-white font-medium mb-3">
              {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected:
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="px-4 py-2 bg-slate-800 rounded-lg text-sm text-slate-300 border border-slate-700"
                >
                  {file.name} ({formatFileSize(file.size)})
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Process Button */}
      {selectedFiles.length > 0 && !isProcessing && results.length === 0 && (
        <button
          onClick={handleOptimize}
          className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold text-lg hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-3"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Start AI Processing
        </button>
      )}

      {/* Processing Progress */}
      {isProcessing && (
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 border border-cyan-500/20">
          <div className="flex items-center justify-between mb-4">
            <span className="text-white font-medium">{currentStage}</span>
            <span className="text-cyan-400 font-bold">{Math.round(currentProgress)}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${currentProgress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
            </div>
          </div>
          {mode === 'batch' && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {selectedFiles.map((_, index) => (
                <div key={index} className="bg-slate-700/50 rounded p-2 text-center">
                  <div className="text-xs text-slate-400 mb-1">File {index + 1}</div>
                  <div className="text-sm text-cyan-400 font-medium">
                    {Math.round(batchProgress[index] || 0)}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-6">
          {/* Result Selector for Batch */}
          {mode === 'batch' && results.length > 1 && (
            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center gap-2 overflow-x-auto">
                {results.map((result, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedResultIndex(index)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg transition-all ${
                      selectedResultIndex === index
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    Image {index + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Comparison View */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 border border-cyan-500/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Processing Results</h3>
              <button
                onClick={() => setShowComparison(!showComparison)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                {showComparison ? 'Hide' : 'Show'} Comparison
              </button>
            </div>

            {showComparison && results[selectedResultIndex] && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Original */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-white font-medium">Original</h4>
                    <span className="text-sm text-slate-400">
                      {formatFileSize(selectedFiles[selectedResultIndex].size)}
                    </span>
                  </div>
                  <div className="relative rounded-lg overflow-hidden bg-slate-800 border-2 border-slate-700">
                    <img
                      src={results[selectedResultIndex].originalUrl}
                      alt="Original"
                      className="w-full h-auto"
                    />
                  </div>
                </div>

                {/* Optimized */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-white font-medium flex items-center gap-2">
                      Optimized
                      <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                        -{calculateCompression(selectedFiles[selectedResultIndex], results[selectedResultIndex].size)}
                      </span>
                    </h4>
                    <span className="text-sm text-cyan-400">
                      {formatFileSize(results[selectedResultIndex].size)}
                    </span>
                  </div>
                  <div className="relative rounded-lg overflow-hidden bg-slate-800 border-2 border-cyan-500">
                    <img
                      src={results[selectedResultIndex].optimizedUrl}
                      alt="Optimized"
                      className="w-full h-auto"
                    />
                    <div className="absolute top-3 right-3 bg-cyan-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Enhanced
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Dimensions</div>
                <div className="text-white font-semibold">
                  {results[selectedResultIndex].dimensions.width} × {results[selectedResultIndex].dimensions.height}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Processing Time</div>
                <div className="text-cyan-400 font-semibold">
                  {(results[selectedResultIndex].processingTime / 1000).toFixed(2)}s
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">File Size</div>
                <div className="text-green-400 font-semibold">
                  {formatFileSize(results[selectedResultIndex].size)}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Compression</div>
                <div className="text-green-400 font-semibold">
                  {calculateCompression(selectedFiles[selectedResultIndex], results[selectedResultIndex].size)}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">AI Model</div>
                <div className="text-white font-semibold text-xs">
                  {selectedModel.name.split(' ')[0]}
                </div>
              </div>
            </div>

            {/* Improvements Applied */}
            <div className="mt-6 pt-6 border-t border-slate-700">
              <h4 className="text-white font-medium mb-3">AI Enhancements Applied:</h4>
              <div className="flex flex-wrap gap-2">
                {results[selectedResultIndex].improvements.backgroundRemoved && (
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Background Removed
                  </span>
                )}
                {results[selectedResultIndex].improvements.autoEnhanced && (
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Auto Enhanced
                  </span>
                )}
                {results[selectedResultIndex].improvements.smartCropped && (
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Smart Cropped
                  </span>
                )}
                {results[selectedResultIndex].improvements.colorCorrected && (
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-sm flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Color Corrected
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => {
                setSelectedFiles([]);
                setResults([]);
                setSelectedResultIndex(0);
              }}
              className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Process New Images
            </button>
            <button
              onClick={() => {
                results.forEach((result, index) => {
                  const link = document.createElement('a');
                  link.href = result.optimizedUrl;
                  link.download = `optimized-${selectedFiles[index].name}`;
                  link.click();
                });
              }}
              className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-lg transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download {results.length > 1 ? 'All' : ''} ({results.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
