/** Which image of a game to prefer: the small thumbnail or the full cover. */
export enum CoverVariant {
  Thumb = "thumb",
  Image = "image",
}

/** How the image fills its box, as CSS `object-fit`. */
export enum CoverFit {
  Contain = "contain",
  Cover = "cover",
}
