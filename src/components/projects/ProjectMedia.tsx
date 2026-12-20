import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { Project } from '../../types';
import { cn } from '../../utils/cn';
import { StatusBadge } from '../ui/StatusBadge';

interface ProjectMediaProps {
  project: Project;
  className?: string;
  priority?: boolean;
}

type ImageStatus = 'loading' | 'loaded' | 'error';

interface ImageState {
  src: string;
  status: ImageStatus;
}

export function ProjectMedia({ project, className, priority = false }: ProjectMediaProps) {
  const [imageState, setImageState] = useState<ImageState>(() => ({
    src: project.image,
    status: project.image ? 'loading' : 'error',
  }));

  // State is tied to the source it belongs to, so changing projects never
  // shows the previous project's loaded/error state.
  const imageStatus: ImageStatus =
    imageState.src === project.image
      ? imageState.status
      : project.image
        ? 'loading'
        : 'error';
  const showImage = Boolean(project.image) && imageStatus !== 'error';

  return (
    <div
      className={cn('relative isolate min-h-[300px] overflow-hidden bg-raised', className)}
    >
      <div aria-hidden="true" className="absolute inset-0 visual-grid opacity-40" />
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/[0.09] blur-3xl"
      />

      {showImage ? (
        <>
          {imageStatus !== 'loaded' ? (
            <span className="skeleton-shimmer absolute inset-0" aria-hidden="true" />
          ) : null}
          <img
            src={project.image}
            alt={project.imageAlt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setImageState({ src: project.image, status: 'loaded' })}
            onError={() => setImageState({ src: project.image, status: 'error' })}
            className={cn(
              'absolute inset-0 h-full w-full transition-opacity duration-500',
              project.imageFit === 'contain' ? 'object-contain p-4 sm:p-6' : 'object-cover',
              imageStatus === 'loaded' ? 'opacity-100' : 'opacity-0',
            )}
          />
          {imageStatus === 'loading' ? (
            <span className="sr-only">Loading project preview</span>
          ) : null}
        </>
      ) : (
        <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
              AT Tech / Project file
            </span>
            <StatusBadge status={project.status} label={project.statusLabel} />
          </div>

          <div className="relative py-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 right-0 select-none font-display text-[7rem] font-semibold leading-none text-accent/[0.06] sm:text-[9rem]"
            >
              {project.name.charAt(0)}
            </span>
            <p className="relative font-display text-[2rem] font-semibold leading-none tracking-[-0.04em] text-content sm:text-4xl">
              {project.name}
            </p>
            <p className="relative mt-3 max-w-[270px] text-xs leading-relaxed text-muted">
              A real project preview will be added when one is available.
            </p>
            <div className="mt-5 h-px w-16 bg-accent/50" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line/70 pt-4">
            <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Preview placeholder
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
              {project.stack.length} technologies
            </span>
          </div>
        </div>
      )}

      {showImage && imageStatus === 'loaded' && project.imageFit !== 'contain' ? (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      ) : null}
    </div>
  );
}
