import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import notify from '../../utils/notify';
import { AVATAR_LIMITS, validateAvatarFile } from '../../utils/profileValidation';

const initials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase() || 'U';

/**
 * Drag-and-drop / click avatar picker. Fully controlled.
 *
 *   <AvatarUpload
 *     currentUrl={profile.profilePictureUrl}
 *     previewUrl={draft.avatarPreview}
 *     fullName={profile.fullName}
 *     onPick={(file, previewUrl) => setAvatar(file, previewUrl)}
 *     onClear={() => setAvatar(null, null)}
 *   />
 */
const AvatarUpload = ({
  currentUrl,
  previewUrl,
  fullName,
  onPick,
  onClear,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const objectUrlRef = useRef(null);

  // Release any blob URL we own when it changes or unmounts.
  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const handleFile = useCallback(
    (file) => {
      if (!file) return;
      const errMsg = validateAvatarFile(file);
      if (errMsg) {
        notify.error(errMsg);
        return;
      }
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      onPick?.(file, url);
    },
    [onPick],
  );

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset so picking the same file again still fires change.
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    onClear?.();
  };

  const showImg = previewUrl || currentUrl;
  const acceptList = AVATAR_LIMITS.types.join(',');

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        whileHover={disabled ? undefined : { scale: 1.02 }}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        className={`
          relative group cursor-pointer select-none
          w-36 h-36 md:w-40 md:h-40 rounded-full
          ring-4 ring-offset-4 ring-offset-surface
          transition-all duration-300
          ${dragOver ? 'ring-primary' : 'ring-primary/30'}
          ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        {showImg ? (
          <img
            src={showImg}
            alt={fullName || t('avatarUpload.profileImgAlt')}
            className="w-full h-full rounded-full object-cover shadow-xl shadow-primary/10"
          />
        ) : (
          <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-[#6750a4] text-on-primary flex items-center justify-center text-4xl font-bold shadow-xl shadow-primary/20">
            {initials(fullName)}
          </div>
        )}

        {/* Hover overlay */}
        <div
          className={`
            absolute inset-0 rounded-full bg-black/55 backdrop-blur-[2px]
            flex flex-col items-center justify-center gap-1
            text-white text-xs font-bold opacity-0 group-hover:opacity-100
            transition-opacity duration-200
          `}
        >
          <span className="material-symbols-outlined text-3xl">photo_camera</span>
          <span>{t('avatarUpload.changePhoto')}</span>
        </div>

        {/* Camera badge (always visible cue) */}
        <span
          className="absolute bottom-1 left-1 w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg shadow-primary/40 border-4 border-surface"
          aria-hidden="true"
        >
          <span className="material-symbols-outlined text-lg">edit</span>
        </span>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={acceptList}
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled}
        />
      </motion.label>

      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-xs text-on-surface-variant">
          {t('avatarUpload.dragDrop')}
        </p>
        <p className="text-[11px] text-on-surface-variant/70">
          {t('avatarUpload.sizeLimit')}
        </p>
      </div>

      {previewUrl && (
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-error hover:text-error/80 transition-colors"
        >
          <span className="material-symbols-outlined text-base">undo</span>
          {t('avatarUpload.revert')}
        </button>
      )}
    </div>
  );
};

export default AvatarUpload;
