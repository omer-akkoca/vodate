import { AppCard, MenuItem, type MenuItemProps } from "@src/shared/ui";

// `showDivider` is decided here from the item's position.
export type MenuEntry = MenuItemProps & { key: string };

interface MenuSectionsProps {
  /** Each inner list is drawn in its own card. */
  sections: MenuEntry[][];
}

export const MenuSections = ({ sections }: MenuSectionsProps) =>
  sections.map((items) => (
    <AppCard key={items[0]?.key} className="py-0">
      {items.map(({ key, ...item }, index) => (
        <MenuItem key={key} {...item} showDivider={index < items.length - 1} />
      ))}
    </AppCard>
  ));
