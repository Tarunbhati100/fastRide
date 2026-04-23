import { Alert, Image, Text, View } from "react-native";
import CustomButton from "./CustomButton";
import { icons } from "@/constants";
import { useSSO } from "@clerk/expo";
import { OAuthStrategy } from "@clerk/types";
import { useState } from "react";
import { router } from "expo-router";
import * as AuthSession from "expo-auth-session";
import { fetchAPI } from "@/lib/fetch";

const OAuth = () => {
  const [submittingStrategy, setSubmittingStrategy] =
    useState<OAuthStrategy | null>(null);

  const { startSSOFlow } = useSSO();
  const handleGoogleSignIn = async (oauthStrategy: OAuthStrategy) => {
    setSubmittingStrategy(oauthStrategy);
    try {
      const { createdSessionId, signUp, setActive } = await startSSOFlow({
        strategy: oauthStrategy,
        // For web, defaults to current path
        // For native, you must pass a scheme, like AuthSession.makeRedirectUri({ scheme, path })
        // For more info, see https://docs.expo.dev/versions/latest/sdk/auth-session/#authsessionmakeredirecturioptions
        redirectUrl: AuthSession.makeRedirectUri({
          scheme: "myApp",
          path: "sso-callback",
        }),
      });

      // If the session was created, set it as the active session
      if (createdSessionId) {
        if (setActive) {
          await setActive!({
            session: createdSessionId,
            navigate: async ({ session, decorateUrl }) => {
              // Handle session tasks
              // See https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks
              if (session?.currentTask) {
                console.log(session?.currentTask);
                return;
              }
            },
          });
          if (signUp?.createdUserId) {
            await fetchAPI("/(api)/user", {
              method: "POST",
              body: JSON.stringify({
                name: `${signUp.firstName} ${signUp.lastName}`,
                email: signUp.emailAddress,
                clerkId: signUp.createdUserId,
              }),
            });
            Alert.alert(
              "Success",
              "SignUp Successfull. Redirecting to home page",
              [
                {
                  text: "OK",
                  onPress: () => {
                    router.push("/(root)/(tabs)/home");
                  },
                },
              ],
              { cancelable: false }
            );
          } else {
            Alert.alert(
              "Success",
              "Session Exists. Redirecting to home page",
              [
                {
                  text: "OK",
                  onPress: () => {
                    router.push("/(root)/(tabs)/home");
                  },
                },
              ],
              { cancelable: false }
            );
          }
        }
      } else {
        Alert.alert("Error", "An error occurred.");
      }
    } catch (err: any) {
      console.error(err);
      return {
        success: false,
        message: err?.errors[0]?.longmessage,
      };
    } finally {
      setSubmittingStrategy(null);
    }
  };
  return (
    <View>
      <View className="flex flex-row justify-center items-center mt-4 gap-x-3">
        <View className="flex-1 h-[1px] bg-general-100" />
        <Text className="text-lg">Or</Text>
        <View className="flex-1 h-[1px] bg-general-100" />
      </View>
      <CustomButton
        title="Log In with Google"
        className="mt-5 w-full shadow-none"
        IconLeft={() => (
          <Image
            source={icons.google}
            resizeMode="contain"
            className="w-5 h-5 mx-2"
          />
        )}
        bgVariant="outline"
        textVariant="primary"
        onPress={() => handleGoogleSignIn("oauth_google")}
      />
    </View>
  );
};

export default OAuth;
