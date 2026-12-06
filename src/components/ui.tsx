import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, styles as s } from "../theme";

const icons = {
  back: {
    source: require("../../assets/figma/8273a.svg"),
    width: 24,
    height: 24,
  },
  next: {
    source: require("../../assets/figma/864d6.svg"),
    width: 16,
    height: 16,
  },
  search: {
    source: require("../../assets/figma/75da0.svg"),
    width: 20,
    height: 20,
  },
  photo: {
    source: require("../../assets/figma/eb25e.svg"),
    width: 28,
    height: 28,
  },
  sparkles: {
    source: require("../../assets/figma/efa87.svg"),
    width: 32,
    height: 32,
  },
  check: {
    source: require("../../assets/figma/72b3e.svg"),
    width: 28,
    height: 28,
  },
  explore: {
    source: require("../../assets/figma/e0f7c.svg"),
    width: 22,
    height: 22,
  },
  exploreActive: {
    source: require("../../assets/figma/7ccac.svg"),
    width: 22,
    height: 22,
  },
  passport: {
    source: require("../../assets/figma/082d3.svg"),
    width: 22,
    height: 22,
  },
  passportActive: {
    source: require("../../assets/figma/91536.svg"),
    width: 22,
    height: 22,
  },
  logo: {
    source: require("../../assets/figma/3e6a9.svg"),
    width: 97.92,
    height: 102,
  },
};
export function Icon({ name }: { name: keyof typeof icons }) {
  const { source, width, height } = icons[name];
  return (
    <Image
      source={source}
      style={{ width, height }}
      contentFit="contain"
      accessible={false}
    />
  );
}

// 09·11강 Components: 반복되는 버튼을 props와 children으로 재사용합니다.
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  busy = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        ui.button,
        secondary && ui.secondaryButton,
        (disabled || busy) && ui.disabled,
      ]}
    >
      {busy && <ActivityIndicator color={colors.action} />}
      <Text
        style={[
          s.label,
          secondary && { color: colors.action },
          disabled && { color: colors.secondary },
          s.center,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function Screen({
  title,
  back,
  children,
  footer,
  tab,
  scroll = true,
}: {
  title: string;
  back?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  tab?: "explore" | "passport";
  scroll?: boolean;
}) {
  return (
    <SafeAreaView style={ui.safe} edges={["top", "left", "right", "bottom"]}>
      <View style={ui.shell}>
        <View style={[ui.header, back && { paddingLeft: 12 }]}>
          {back && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="뒤로가기"
              style={ui.back}
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
            >
              <Icon name="back" />
            </TouchableOpacity>
          )}
          <Text style={s.title}>{title}</Text>
        </View>
        <KeyboardAvoidingView
          style={ui.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {scroll ? (
            <ScrollView
              style={ui.flex}
              contentContainerStyle={s.content}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            <View style={ui.flex}>{children}</View>
          )}
          {footer && <View style={ui.footer}>{footer}</View>}
        </KeyboardAvoidingView>
        {tab && (
          <View style={ui.tabs}>
            {(
              [
                { key: "explore", label: "도시 탐색", href: "/" },
                { key: "passport", label: "여행 여권", href: "/passport" },
              ] as const
            ).map((item) => (
              <TouchableOpacity
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === item.key }}
                style={[
                  ui.tab,
                  tab === item.key && { backgroundColor: colors.accent },
                ]}
                onPress={() => router.navigate(item.href)}
              >
                <Icon
                  name={tab === item.key ? `${item.key}Active` : item.key}
                />
                <Text
                  style={[
                    s.caption,
                    tab === item.key && { color: colors.action },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

export function Heading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={s.group}>
      <Text style={s.heading}>{title}</Text>
      {subtitle && <Text style={s.body}>{subtitle}</Text>}
    </View>
  );
}
export function Feedback({
  message,
  retry,
  action = "다시 시도하기",
}: {
  message: string;
  retry?: () => void;
  action?: string;
}) {
  return (
    <View style={ui.feedback} accessibilityLiveRegion="polite">
      <Text style={[s.body, s.center]}>{message}</Text>
      {retry && <Button title={action} secondary onPress={retry} />}
    </View>
  );
}
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        ui.chip,
        selected && {
          borderColor: colors.action,
          backgroundColor: colors.accent,
        },
      ]}
    >
      <Text
        style={[
          s.label,
          { color: selected ? colors.action : colors.secondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
export function Statistics({
  items,
  success = false,
}: {
  items: { value: string | number; label: string }[];
  success?: boolean;
}) {
  return (
    <View
      style={[
        ui.statistics,
        success && { backgroundColor: colors.successBackground },
      ]}
    >
      {items.map((item) => (
        <View key={item.label} style={ui.stat}>
          <Text style={[s.heading, { color: colors.success }]}>
            {item.value}
          </Text>
          <Text style={[s.caption, s.center]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}
export function Missing({
  message = "이 항목을 찾을 수 없어요.",
}: {
  message?: string;
}) {
  return (
    <Screen title="City Bingo" back>
      <Feedback
        message={message}
        action="도시 탐색으로"
        retry={() => router.replace("/")}
      />
    </Screen>
  );
}
const ui = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  shell: { flex: 1, width: "100%", maxWidth: 600, alignSelf: "center" },
  flex: { flex: 1 },
  header: {
    minHeight: 56,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 56,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: { backgroundColor: colors.subtle },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 8,
    backgroundColor: colors.canvas,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    padding: 8,
    backgroundColor: colors.card,
  },
  tab: {
    flex: 1,
    minHeight: 56,
    borderRadius: 12,
    gap: 4,
    paddingVertical: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  feedback: { gap: 16, paddingVertical: 24 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    justifyContent: "center",
  },
  statistics: {
    flexDirection: "row",
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 12,
    gap: 16,
  },
  stat: { flex: 1, alignItems: "center", gap: 4 },
});
