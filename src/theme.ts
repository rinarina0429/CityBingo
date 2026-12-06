import { StyleSheet } from "react-native";

export const colors = {
  canvas: "#FFFFFF",
  card: "#FAFAF8",
  subtle: "#F5F4F1",
  border: "#E5E2DC",
  text: "#2C261F",
  secondary: "#72695F",
  orange: "#FF8B3D",
  accent: "#FFF0E5",
  action: "#A8460D",
  success: "#7C350B",
  successBackground: "#FFE1CC",
};
export const fonts = {
  regular: "NotoSansKR_400Regular",
  medium: "NotoSansKR_500Medium",
  bold: "NotoSansKR_700Bold",
};
export const styles = StyleSheet.create({
  content: { padding: 24, gap: 16, paddingBottom: 32 },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 32,
    color: colors.text,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 28,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.secondary,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 20,
    color: colors.secondary,
  },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 56,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  spread: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  group: { gap: 8 },
  panel: {
    backgroundColor: colors.subtle,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  center: { textAlign: "center" },
});
