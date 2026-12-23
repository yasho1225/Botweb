import type { Photo } from "./data";

export function Credit({ photo }: { photo: Photo }) {
  return <>{photo.note}. Photograph by <a href={photo.url} target="_blank" rel="noreferrer">{photo.by}</a></>;
}
