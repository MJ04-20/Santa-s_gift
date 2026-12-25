import React from 'react';
import type { MemoryPhoto } from '../../data/photos';

interface PhotoLightboxProps {
  photo: MemoryPhoto;
  imageUrl: string;
  onClose: () => void;
}

/**
 * Crisp glassmorphic lightbox overlay shown when tapping any 3D memory frame.
 */
export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photo,
  imageUrl,
  onClose,
}) => {
  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
    >
      <div
        className="lightbox-card glass-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lightbox-image-wrap">
          <img
            src={imageUrl}
            alt={photo.title}
            className="lightbox-image"
            draggable={false}
          />
        </div>

        <div className="lightbox-meta">
          <div className="lightbox-badge">{photo.dateLabel}</div>
          <h3 className="lightbox-title serif-title">{photo.title}</h3>
          <p className="lightbox-caption">{photo.caption}</p>
        </div>

        <button type="button" className="primary-btn" onClick={onClose}>
          Continue Walking →
        </button>
      </div>
    </div>
  );
};
