import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import OAuth from "@/components/OAuth";
import { icons, images } from "@/constants";
import { useSignIn } from "@clerk/expo";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const OnSignInPress = async () => {
    const { error } = await signIn.password({
      emailAddress: form.email,
      password: form.password,
    });
    if (error) {
      console.error(JSON.stringify(error, null, 2));
      return;
    }

    console.log("success!!");
    if (signIn.status === "complete") {
      router.push("/(root)/(tabs)/home");
    } else if (signIn.status === "needs_second_factor") {
      // See https://clerk.com/docs/guides/development/custom-flows/authentication/multi-factor-authentication
      console.log("inside second factor!!");
    } else if (signIn.status === "needs_client_trust") {
      // For other second factor strategies,
      console.log("inside client trust!!");
      // see https://clerk.com/docs/guides/development/custom-flows/authentication/client-trust
      const emailCodeFactor = signIn.supportedSecondFactors.find(
        (factor) => factor.strategy === "email_code"
      );

      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode();
      }
    } else {
      // Check why the sign-in is not complete
      console.log("inside not complete!!");

      console.error("Sign-in attempt not complete:", signIn);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView className="flex-1 bg-white">
        <View className="flex-1 bg white">
          <View className="relative w-full h-[250px]">
            <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
            <Text className="text-3xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
              Welcome
            </Text>
          </View>
        </View>
        <View className="p-5">
          <InputField
            label="Email"
            placeholder="Enter Your Email"
            icon={icons.email}
            value={form.email}
            onChangeText={(value) => setForm({ ...form, email: value })}
          />
          <InputField
            label="Password"
            placeholder="Enter Your Password"
            icon={icons.lock}
            value={form.password}
            secureTextEntry={true}
            onChangeText={(value) => setForm({ ...form, password: value })}
          />

          <CustomButton
            title="Sign In"
            onPress={OnSignInPress}
            className="mt-6"
          />

          <OAuth />

          <View className="flex flex-row justify-center">
            <Text className="text-lg text-general-200 mt-10">
              Don't have an account?{" "}
            </Text>

            <Link href={"/sign-up"} className="text-lg text-general-200 mt-10">
              <Text className="text-primary-500">Sign Up</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
