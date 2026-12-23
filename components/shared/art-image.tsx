import { getImageProps } from "next/image";

type Props = { src: string; tall: string; alt: string; className?: string; priority?: boolean };

/** A full-window picture with its own portrait crop, so phones get a sharp image framed for a tall screen. */
export function ArtImage({ src, tall, alt, className, priority }: Props) {
  const common = { alt, fill: true, sizes: "100vw", priority } as const;
  const { props: { srcSet: tallSet } } = getImageProps({ ...common, src: tall });
  const { props } = getImageProps({ ...common, src });
  return (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={tallSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props come from next/image, alt included */}
      <img {...props} className={className} />
    </picture>
  );
}
