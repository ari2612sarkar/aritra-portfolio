import type { ProjectMedia } from '@/data/projects';
import { asset } from '@/lib/utils';

/** A real screenshot from the project's repository. Dimensions are set so nothing shifts on load. */
export function ProjectImage({ media, sizes }: { media: ProjectMedia; sizes: string }) {
  return (
    <img
      src={asset(`images/${media.file}-720.webp`)}
      srcSet={`${asset(`images/${media.file}-720.webp`)} 720w, ${asset(`images/${media.file}-${media.width}.webp`)} ${media.width}w`}
      sizes={sizes}
      width={720}
      height={450}
      alt={media.alt}
      loading="lazy"
      decoding="async"
      className="aspect-[16/10] w-full object-cover object-top"
    />
  );
}
