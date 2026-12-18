import { PagerView, type PagerViewRef } from "@expo/ui/community/pager-view";
import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { formatNumber } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import { ConversationList } from "../components/ConversationList";
import { useConversations } from "../hooks/useConversations";

export const MessagesScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { scheme, colors } = useColorScheme();
  const pager = useRef<PagerViewRef>(null);
  const [page, setPage] = useState(0);
  // Same cached query as the requests tab, for the number in its label.
  const { conversations: requests } = useConversations("requests");

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top + 12 }}
    >
      <View className="gap-4 px-4 pb-2">
        <Text variant="title">{t("messages.title")}</Text>
        <SegmentedControl
          values={[
            t("messages.tabs.chats"),
            requests.length > 0
              ? t("messages.tabs.requestsCount", {
                  formatted: formatNumber(requests.length),
                })
              : t("messages.tabs.requests"),
          ]}
          selectedIndex={page}
          appearance={scheme}
          tintColor={colors.primary}
          onChange={({ nativeEvent }) => {
            setPage(nativeEvent.selectedSegmentIndex);
            pager.current?.setPage(nativeEvent.selectedSegmentIndex);
          }}
          testID="messages-tabs"
        />
      </View>
      <PagerView
        ref={pager}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={({ nativeEvent }) => setPage(nativeEvent.position)}
      >
        <ConversationList key="chats" kind="chats" />
        <ConversationList key="requests" kind="requests" />
      </PagerView>
    </View>
  );
};
