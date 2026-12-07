import { PropsWithChildren } from "react";
import { SafeAreaView } from "react-native-screens/experimental";

export const TabContent: React.FC<PropsWithChildren> = ({ children }) => (
  <SafeAreaView edges={{ bottom: true }}>{children}</SafeAreaView>
);
