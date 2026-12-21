import { clsx } from "clsx";
import type { ChangeEvent, ReactNode } from "react";

interface FilePickerProps {
  onFile: (file: File) => void;
  className?: string;
  children: ReactNode;
}

export default function FilePicker({
  onFile,
  className,
  children,
}: FilePickerProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onFile(file);
    }
  };

  return (
    <label
      className={clsx(
        "btn relative flex min-h-24 cursor-pointer flex-col justify-center gap-2 p-5",
        className,
      )}
    >
      <input
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={handleChange}
      />
      {children}
    </label>
  );
}
