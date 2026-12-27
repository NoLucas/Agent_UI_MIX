import 'dart:ui' show FontFeature;
import 'package:flutter/material.dart';

/// Quiet Studio / affectUI design tokens for native Flutter (Dart 3 + Material 3).
abstract final class AgentUiTokens {
  // Softly cool-tinted light-studio surfaces
  static const Color canvas = Color(0xFFF8F9FB);
  static const Color stage = Color(0xFFF3F4F7);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceSubtle = Color(0x070F172A); // rgba(15, 23, 42, 0.028)
  static const Color surfaceMuted = Color(0x0D0F172A); // rgba(15, 23, 42, 0.052)
  static const Color surfaceHover = Color(0x0B0F172A); // rgba(15, 23, 42, 0.044)

  // 3-tier optical text hierarchy
  static const Color fg = Color(0xE30F172A); // rgba(15, 23, 42, 0.89)
  static const Color fgStrong = Color(0xFF0C1220);
  static const Color fgMuted = Color(0x9E0F172A); // rgba(15, 23, 42, 0.62)
  static const Color fgSubtle = Color(0x7D0F172A); // rgba(15, 23, 42, 0.49)

  // 0.5px hairlines
  static const Color hairline = Color(0x130F172A); // rgba(15, 23, 42, 0.076)
  static const Color hairlineStrong = Color(0x240F172A); // rgba(15, 23, 42, 0.14)

  // Primary & dark island palette
  static const Color primary = Color(0xFF111318);
  static const Color onPrimary = Color(0xFFFFFFFF);
  static const Color islandBg = Color(0xFF09090B);
  static const Color islandInk = Color(0xFFF4F4F5);
  static const Color islandMuted = Color(0xFFA1A1AA);
  static const Color islandBorder = Color(0x1AFFFFFF);

  // Semantic accents
  static const Color blue = Color(0xFF0190FE);
  static const Color green = Color(0xFF1E9E68);
  static const Color amber = Color(0xFFD97706);
  static const Color red = Color(0xFFE5484D);
  static const Color violet = Color(0xFF6B5BC6);
  static const Color slate = Color(0xFF71717A);

  // Concentric border-radius scale (Outer = Inner + Padding)
  static const double radiusStage = 18.0;
  static const double radiusFrame = 14.0;
  static const double radiusCard = 11.0;
  static const double radiusPanel = 10.0;
  static const double radiusInner = 8.0;
  static const double radiusControl = 7.0;
  static const double radiusChip = 5.0;

  // Canonical silky motion curves & durations
  static const Curve silkyCurve = Cubic(0.22, 1.0, 0.36, 1.0);
  static const Curve chartCurve = Cubic(0.32, 0.72, 0.24, 1.0);
  static const Duration fastDuration = Duration(milliseconds: 180);
  static const Duration mediumDuration = Duration(milliseconds: 280);
  static const Duration calmDuration = Duration(milliseconds: 420);

  // Typography helpers with tabular numbers
  static const List<FontFeature> tabularFeatures = [FontFeature.tabularFigures()];

  static TextStyle titleStyle({Color color = fgStrong, double fontSize = 13.0}) => TextStyle(
        fontSize: fontSize,
        fontWeight: FontWeight.w500,
        letterSpacing: -0.15,
        height: 1.35,
        color: color,
      );

  static TextStyle bodyStyle({Color color = fg, double fontSize = 13.0, FontWeight weight = FontWeight.w400}) =>
      TextStyle(
        fontSize: fontSize,
        fontWeight: weight,
        height: 1.45,
        color: color,
      );

  static TextStyle subtleStyle({Color color = fgSubtle, double fontSize = 11.5, FontWeight weight = FontWeight.w400}) =>
      TextStyle(
        fontSize: fontSize,
        fontWeight: weight,
        height: 1.35,
        color: color,
      );

  static TextStyle tabularStyle({
    Color color = fg,
    double fontSize = 12.0,
    FontWeight fontWeight = FontWeight.w500,
    double? letterSpacing,
  }) =>
      TextStyle(
        fontSize: fontSize,
        fontWeight: fontWeight,
        letterSpacing: letterSpacing,
        height: 1.3,
        color: color,
        fontFeatures: tabularFeatures,
      );

  static TextStyle monoStyle({
    Color color = fgStrong,
    double fontSize = 11.5,
    FontWeight fontWeight = FontWeight.w500,
  }) =>
      TextStyle(
        fontFamily: 'monospace',
        fontFamilyFallback: const ['JetBrains Mono', 'SFMono-Regular', 'Menlo'],
        fontSize: fontSize,
        fontWeight: fontWeight,
        height: 1.3,
        color: color,
        fontFeatures: tabularFeatures,
      );

  // Hairline BoxDecoration helpers
  static BoxDecoration frameDecoration({bool hovered = false, double radius = radiusFrame}) => BoxDecoration(
        color: surface,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(
          color: hovered ? hairlineStrong : hairline,
          width: 0.5,
        ),
        boxShadow: hovered
            ? const [
                BoxShadow(color: Color(0x130F172A), blurRadius: 10, offset: Offset(0, 4), spreadRadius: -3),
                BoxShadow(color: Color(0x100F172A), blurRadius: 22, offset: Offset(0, 10), spreadRadius: -8),
              ]
            : const [
                BoxShadow(color: Color(0x140F172A), blurRadius: 2, offset: Offset(0, 1), spreadRadius: -1),
                BoxShadow(color: Color(0x0C0F172A), blurRadius: 8, offset: Offset(0, 3), spreadRadius: -3),
              ],
      );

  static BoxDecoration insetDecoration({
    double radius = radiusInner,
    Color color = surfaceSubtle,
    Color borderColor = hairline,
  }) =>
      BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: borderColor, width: 0.5),
      );

  static BoxDecoration badgeDecoration({
    required Color fill,
    Color? borderColor,
    double radius = radiusChip,
  }) =>
      BoxDecoration(
        color: fill,
        borderRadius: BorderRadius.circular(radius),
        border: borderColor == null ? null : Border.all(color: borderColor, width: 0.5),
      );

  static ThemeData lightTheme() => ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        scaffoldBackgroundColor: canvas,
        colorScheme: ColorScheme.fromSeed(
          seedColor: blue,
          brightness: Brightness.light,
          surface: surface,
          primary: primary,
          onPrimary: onPrimary,
          error: red,
        ),
      );
}
