import type { IconType } from "react-icons";
import { FiHome, FiPlusSquare } from "react-icons/fi";

export type MenuItem = {
  to: string;
  label: string;
  icon: IconType;
};

export const menuItems: MenuItem[] = [
  { to: "/dashboard", label: "Anasayfa", icon: FiHome },
  { to: "/content/new", label: "İçerik Ekle", icon: FiPlusSquare },
];
