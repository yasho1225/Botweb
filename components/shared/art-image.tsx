import { getImageProps } from "next/image";

type Props = { src: string; tall: string; alt: string; className?: string; priority?: boolean; asMade?: boolean };

/**
 * A full-window picture with its own portrait crop, so phones get a sharp image framed for a tall screen.
 * An opening picture (priority), or one marked `asMade`, is served as the file we made: converting it on the first visit after a release takes seconds, and the page is dark until then.
 */
export function ArtImage({ src, tall, alt, className, priority, asMade = priority }: Props) {
  const common = { alt, fill: true, sizes: "100vw", priority, unoptimized: asMade } as const;
  const { props: { srcSet: tallSet, src: tallSrc } } = getImageProps({ ...common, src: tall });
  const { props } = getImageProps({ ...common, src });
  return (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={tallSet ?? tallSrc} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props come from next/image, alt included */}
      <img {...props} className={className} />
    </picture>
  );
}
