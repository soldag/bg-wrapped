import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  label: string;
  onClick: () => void;
}

export default function BackButton({ label, onClick }: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="btn flex w-19 flex-none items-center justify-center bg-paper text-ink"
    >
      <ArrowLeft className="size-8" strokeWidth={3} />
    </button>
  );
}
