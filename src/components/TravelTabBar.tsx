import type { BottomTabBarProps } from "expo-router/js-tabs";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, styles as s } from "../theme";
import { Icon } from "./ui";

// 05강 탭 내비게이션: Stack push 대신 탭 선택 상태만 변경합니다.
export function TravelTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const selected = state.index === index;
          const icon = route.name === "(explore)" ? "explore" : "passport";
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              aria-selected={selected}
              accessibilityLabel={descriptors[route.key].options.title}
              style={[styles.tab, selected && styles.selected]}
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!selected && !event.defaultPrevented)
                  navigateToTab(route.key);
              }}
              onLongPress={() =>
                emitter.emit({ type: "tabLongPress", target: route.key })
              }
            >
              <Icon name={selected ? `${icon}Active` : icon} />
              <Text style={[s.caption, selected && { color: colors.action }]}>
                {descriptors[route.key].options.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { backgroundColor: colors.card },
  tabs: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    flexDirection: "row",
    gap: 8,
    padding: 8,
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
  selected: { backgroundColor: colors.accent },
});
