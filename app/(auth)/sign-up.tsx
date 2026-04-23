import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import OAuth from "@/components/OAuth";
import { icons, images } from "@/constants";
import { fetchAPI } from "@/lib/fetch";
import { useAuth, useSignUp } from "@clerk/expo";
import { Href, Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ReactNativeModal } from "react-native-modal";

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();
  const [showSuccessModal, setshowSuccessModal] = useState(false);
  const [verification, setVerification] = useState({
    state: "default",
    error: "",
    code: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const OnSignUpPress = async () => {
    const { error } = await signUp.password({
      emailAddress: form.email,
      password: form.password,
    });

    if (error) {
      setVerification({
        ...verification,
        error: error.longMessage ?? "",
        state: "failed",
      });
      console.error(error);
      Alert.alert("Error", error.message ?? "");
    }

    if (!error) {
      await signUp.verifications.sendEmailCode();
      setVerification({
        ...verification,
        state: "pending",
      });
    }
  };

  const handleVerify = async () => {
    const { error } = await signUp.verifications.verifyEmailCode({
      code: verification.code,
    });

    if (error) {
      setVerification({
        ...verification,
        error: error.message ?? "",
      });
      console.error(JSON.stringify(error, null, 2));
      return;
    }

    if (signUp.status === "complete") {
      const res = await fetchAPI("/(api)/user", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          clerkId: signUp.createdUserId,
        }),
      });
      console.log(res);
      setVerification({
        ...verification,
        state: "success",
      });
    } else {
      setVerification({
        ...verification,
        error: "Verification Failed",
        state: "failed",
      });
      console.error("Sign-up attempt not complete:", signUp);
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
              Create Your Account
            </Text>
          </View>
        </View>
        <View className="p-5">
          <InputField
            label="Name"
            placeholder="Enter Your Name"
            icon={icons.person}
            value={form.name}
            onChangeText={(value) => setForm({ ...form, name: value })}
          />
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
            title="Sign Up"
            onPress={OnSignUpPress}
            className="mt-6"
          />

          <OAuth />

          <View className="flex flex-row justify-center">
            <Text className="text-lg text-general-200 mt-10">
              Already have an account?{" "}
            </Text>

            <Link href={"/sign-in"} className="text-lg text-general-200 mt-10">
              <Text className="text-primary-500">Sign In</Text>
            </Link>
          </View>

          <ReactNativeModal
            isVisible={verification.state === "pending"}
            onModalHide={() => {
              if (verification.state === "success") setshowSuccessModal(true);
            }}
          >
            <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
              <Text className="text-2xl font-JakartaExtraBold mb-2">
                Verification
              </Text>
              <Text className="font-JakartaExtra mb-5">
                We've sent a verification code to {form.email}
              </Text>

              <InputField
                label="Code"
                icon={icons.lock}
                placeholder="12345"
                value={verification.code}
                placeholderTextColor="#6b7280"
                keyboardType="numeric"
                onChangeText={(code) =>
                  setVerification({ ...verification, code })
                }
              />

              {verification.error && (
                <Text className="text-red-500 text-sm mt-1">
                  {verification.error}
                </Text>
              )}

              <CustomButton
                title="Verify Email"
                onPress={handleVerify}
                className="mt-5 bg-success-500"
              />
            </View>
          </ReactNativeModal>

          <ReactNativeModal isVisible={showSuccessModal}>
            <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
              <Image
                source={images.check}
                className="w-[110px] h-[110px] mx-auto my-5"
              />
              <Text className="text-3xl font-JakartaBold text-center">
                Verified
              </Text>
              <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
                You have successfully verified your account.
              </Text>

              <CustomButton
                title="Browse Home"
                onPress={() => router.replace("/(root)/(tabs)/home")}
                className="mt-5"
              />
            </View>
          </ReactNativeModal>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
