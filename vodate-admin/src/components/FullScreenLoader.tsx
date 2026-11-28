import { FiLoader } from "react-icons/fi";

export default function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-muted">
      <FiLoader className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}
