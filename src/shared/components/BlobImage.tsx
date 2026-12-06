import { useCallback, type ComponentProps } from 'react';

export type BlobImageProps = Omit<ComponentProps<'img'>, 'src' | 'ref'> & {
  /** A file the member picked (or any Blob), shown before it is uploaded. */
  blob: Blob;
  alt: string;
};

/**
 * `<img>` of a local file. The object URL is created when the image mounts (or the blob changes)
 * and revoked in the ref's cleanup, so it never leaks and needs no state or effect.
 */
export function BlobImage({ blob, alt, ...props }: BlobImageProps) {
  const attach = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(blob);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [blob],
  );

  return <img ref={attach} alt={alt} {...props} />;
}
