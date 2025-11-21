import React from 'react';
import { ImageFile } from '../types';

interface HistoryStripProps {
  images: string[];
  onSelectImage: (imageDataUrl: string) => void;
  onDeleteImage: (index: number) => void;
  currentBaseImage: ImageFile | null;
}

export const HistoryStrip: React.FC<HistoryStripProps> = ({ images, onSelectImage, onDeleteImage, currentBaseImage }) => {
  if (images.length === 0) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Creation History</h2>
      <div className="flex overflow-x-auto space-x-4 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-inner">
        {images.map((imgSrc, index) => {
          const isActive = currentBaseImage?.sourceDataUrl === imgSrc;
          return (
            <div
              key={`${index}-${imgSrc.substring(imgSrc.length-10)}`}
              className={`relative flex-shrink-0 w-36 h-36 rounded-lg overflow-hidden group transition-all duration-200 transform hover:-translate-y-1 ${isActive ? 'ring-4 ring-purple-500 shadow-lg' : 'ring-2 ring-transparent'}`}
            >
              <img src={imgSrc} alt={`History item ${index + 1}`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <button
                  onClick={(e) => { e.stopPropagation(); onSelectImage(imgSrc); }}
                  className="bg-purple-600 text-white p-2.5 rounded-full hover:bg-purple-700 transition-colors shadow-lg"
                  title="Use this as the base image for editing"
                >
                  <span className="text-2xl" role="img" aria-label="Edit this image">🎨</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteImage(index); }}
                  className="bg-red-600 text-white p-2.5 rounded-full hover:bg-red-700 transition-colors shadow-lg"
                  title="Delete this image from history"
                >
                   <span className="text-2xl" role="img" aria-label="Delete this image">🗑️</span>
                </button>
              </div>
               {isActive && (
                  <div className="absolute top-1 right-1 bg-purple-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                    Active
                  </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};