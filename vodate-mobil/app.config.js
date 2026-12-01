/**
 * Extends app.json with values that come from the environment.
 * Google Sign-In on iOS needs the reversed iOS client id as a URL scheme:
 *   1234-abc.apps.googleusercontent.com → com.googleusercontent.apps.1234-abc
 */
const toGoogleIosUrlScheme = (clientId) =>
  clientId
    ? `com.googleusercontent.apps.${clientId.replace(".apps.googleusercontent.com", "")}`
    : undefined;

module.exports = ({ config }) => {
  const iosUrlScheme = toGoogleIosUrlScheme(
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  );

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      iosUrlScheme
        ? ["@react-native-google-signin/google-signin", { iosUrlScheme }]
        : "@react-native-google-signin/google-signin",
    ],
  };
};
