import type { ReactNode } from "react";

import Note from "@/components/views/StoryView/components/card/Note";

interface CardFooterProps {
  note?: ReactNode;
  noteAnimationOrder?: number;
  children?: ReactNode;
}

export default function CardFooter({
  note,
  noteAnimationOrder,
  children,
}: CardFooterProps) {
  return (
    <>
      {note && <Note animationOrder={noteAnimationOrder}>{note}</Note>}
      {children}
    </>
  );
}
