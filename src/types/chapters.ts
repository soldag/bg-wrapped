export enum Chapter {
  Plays = "plays",
  Games = "games",
  Social = "social",
  Competition = "competition",
  Collection = "collection",
  Profile = "profile",
}

export const CHAPTER_ORDER: readonly Chapter[] = [
  Chapter.Plays,
  Chapter.Games,
  Chapter.Social,
  Chapter.Competition,
  Chapter.Collection,
  Chapter.Profile,
];

/** Full class names, so Tailwind picks them up. */
export const CHAPTER_BG: Record<Chapter, string> = {
  [Chapter.Plays]: "bg-plays",
  [Chapter.Games]: "bg-games",
  [Chapter.Social]: "bg-social",
  [Chapter.Competition]: "bg-competition",
  [Chapter.Collection]: "bg-collection",
  [Chapter.Profile]: "bg-profile",
};

export const CHAPTER_TEXT: Record<Chapter, string> = {
  [Chapter.Plays]: "text-plays",
  [Chapter.Games]: "text-games",
  [Chapter.Social]: "text-social",
  [Chapter.Competition]: "text-competition",
  [Chapter.Collection]: "text-collection",
  [Chapter.Profile]: "text-profile",
};
