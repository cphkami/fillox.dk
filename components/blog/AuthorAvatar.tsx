import { Photo } from "@/components/ui";
import type { PostAuthor } from "./postView";

/**
 * The author's round portrait in the bylines and the author box, for a practitioner. The team
 * ("Fillox-holdet") has no portrait and gets no avatar at all: nothing is rendered, so the name
 * starts the row (the owner removed the former "OX" mark on 2026-11-30: it meant nothing to
 * readers). Decorative (`alt=""`): the name is always next to it. `className` sizes it
 * (e.g. "size-10 md:size-11"); `sizes` is the portrait's next/image sizes.
 */
export function AuthorAvatar({ author, sizes, className }: { author: PostAuthor; sizes: string; className: string }) {
  if (!author.image) return null;
  return <Photo image={{ ...author.image, alt: "" }} sizes={sizes} radius="50%" className={`shrink-0 ${className}`} />;
}
