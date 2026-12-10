import type { IconType } from "react-icons";
import { FiGrid, FiHome, FiList, FiPlusSquare } from "react-icons/fi";

export type MenuItem = {
  to: string;
  label: string;
  icon: IconType;
  /** false: alt sayfalarda da (ör. /categories/3) aktif görünsün. */
  end?: boolean;
};

export const menuItems: MenuItem[] = [
  { to: "/dashboard", label: "Anasayfa", icon: FiHome },
  { to: "/content/new", label: "İçerik Ekle", icon: FiPlusSquare },
  { to: "/categories", label: "Kategoriler", icon: FiGrid, end: false },
  { to: "/events", label: "Olaylar", icon: FiList, end: false },
];
