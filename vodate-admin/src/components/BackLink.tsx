import { Link } from "react-router";
import { FiArrowLeft } from "react-icons/fi";

type BackLinkProps = {
  to: string;
  label: string;
};

export default function BackLink({ to, label }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <FiArrowLeft className="size-4" />
      {label}
    </Link>
  );
}
