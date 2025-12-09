
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ImageResult } from './components/ImageResult';
import { Spinner } from './components/Spinner';
import { ErrorMessage } from './components/ErrorMessage';
import { restorePhoto } from './services/geminiService';

const App: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [restoredImageUrl, setRestoredImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setOriginalFile(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setRestoredImageUrl(null);
    setError(null);
  };

  const handleRestoreClick = useCallback(async () => {
    if (!originalFile) {
      setError('Vui lòng tải ảnh lên trước.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRestoredImageUrl(null);

    try {
      const restoredImage = await restorePhoto(originalFile);
      setRestoredImageUrl(restoredImage);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.';
      setError(`Không thể phục hồi ảnh. ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [originalFile]);

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalImageUrl(null);
    setRestoredImageUrl(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <Header />
        <main className="mt-8">
          {error && <ErrorMessage message={error} />}

          {!originalImageUrl && <ImageUploader onImageUpload={handleImageUpload} />}

          {originalImageUrl && !restoredImageUrl && !isLoading && (
            <div className="text-center bg-slate-800 p-8 rounded-lg shadow-xl">
              <h2 className="text-2xl font-semibold mb-4 text-sky-400">Ảnh Sẵn Sàng</h2>
              <p className="mb-6 text-slate-400">Ảnh của bạn đã sẵn sàng để được phục hồi.</p>
              <img src={originalImageUrl} alt="Xem trước ảnh gốc" className="max-w-xs md:max-w-sm mx-auto rounded-lg shadow-md mb-6" />
              <button
                onClick={handleRestoreClick}
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 bg-sky-600 text-white font-bold rounded-md hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900 transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed"
              >
                Phục Hồi Ảnh
              </button>
            </div>
          )}

          {isLoading && (
            <div className="text-center">
              <Spinner />
              <p className="mt-4 text-lg text-slate-400 animate-pulse">
                Đang phục hồi ảnh của bạn... quá trình này có thể mất một chút thời gian.
              </p>
            </div>
          )}

          {restoredImageUrl && originalImageUrl && (
            <div>
              <ImageResult
                originalImage={originalImageUrl}
                restoredImage={restoredImageUrl}
              />
              <div className="mt-8 text-center">
                <button
                  onClick={handleReset}
                  className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900 transition-colors"
                >
                  Phục Hồi Ảnh Khác
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;