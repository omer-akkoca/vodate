import { PropsWithChildren } from "react";
import { View } from "react-native";

export const TabContent: React.FC<PropsWithChildren> = ({ children }) => (
  <View className="flex-1">{children}</View>
);
