import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { HomeCard } from "../components/HomeCard";
import { TabContent } from "../components/TabContent";
import { WelcomeHeader } from "../components/WelcomeHeader";
import { useOpenMatches } from "../hooks/useOpenMatches";
import { useWelcomeName } from "../hooks/useWelcomeName";

export const HomeScreen = () => {
  const { t } = useTranslation();
  const name = useWelcomeName();
  const openMatches = useOpenMatches();

  return (
    <View className="flex-1 bg-background">
      <WelcomeHeader
        title={name ? t("home.welcome", { name }) : t("home.welcomeNoName")}
      />
      <TabContent>
        <View className="flex-1 gap-4 p-4">
          <HomeCard
            label={t("home.cards.matches")}
            className="bg-card-matches"
            onPress={openMatches}
            testID="home-card-matches"
          />
          <View className="flex-1 flex-row gap-4">
            <HomeCard
              label={t("home.cards.monthlyTop")}
              className="bg-card-monthly"
              onPress={() => router.push("/monthly-top")}
              testID="home-card-monthly-top"
            />
            <HomeCard
              label={t("home.cards.cityTop")}
              className="bg-card-city"
              onPress={() => router.push("/city-top")}
              testID="home-card-city-top"
            />
          </View>
        </View>
      </TabContent>
    </View>
  );
};
