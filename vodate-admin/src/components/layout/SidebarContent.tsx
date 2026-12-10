import { NavLink } from "react-router";
import { FiLogOut } from "react-icons/fi";
import { useSignOut } from "../../actions/auth";
import { useProfile } from "../../actions/profiles";
import { useAppSelector } from "../../hooks/redux";
import { menuItems } from "../../navigation/menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarContentProps = {
  onNavigate?: () => void;
};

export default function SidebarContent({ onNavigate }: SidebarContentProps) {
  const user = useAppSelector((state) => state.auth.session?.user);
  const { data: profile } = useProfile(user?.id);
  const signOut = useSignOut();

  const displayName = profile?.username || user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-6 py-5">
        <span className="text-xl font-bold tracking-tight">vodate</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {menuItems.map(({ to, label, icon: Icon, end = true }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive &&
                  "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-2 border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <Avatar>
            {profile?.avatar_url && (
              <AvatarImage src={profile.avatar_url} alt={displayName} />
            )}
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <span className="truncate text-sm font-medium">{displayName}</span>
        </div>
        <Button
          variant="ghost"
          className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
        >
          <FiLogOut />
          Çıkış yap
        </Button>
      </div>
    </div>
  );
}
