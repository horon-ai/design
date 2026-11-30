import { useId, useRef, useState, type ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { spacing } from "@horon-ai/tokens";

/** Which ends of a horizontal tray hide content past the visible area. */
type Edges = { start: boolean; end: boolean };

/** Props of {@link FadingScrollView}. */
export type FadingScrollViewProps = {
  /** Colour the hidden edge fades into: the tray's own fill, or the page under a bare list. */
  fadeColor: string;
  /** Layout of the frame that holds the scroller and its fades. */
  style?: StyleProp<ViewStyle>;
  /**
   * Corner radius of the frame, which also clips the fades. A pill tray passes its round end so a fade
   * never pokes out past the curve as a square block. @default 0
   */
  radius?: number;
  /** Passed to the inner scroller's content container. */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** The row that scrolls. */
  children: ReactNode;
};

/** Width of the fade at a hidden edge, react's `scroll-tray` 1.5rem. */
const FADE = spacing["6"];

/** One gradient from the tray colour to clear, pointing into the tray. */
function EdgeFade({ side, color }: { side: "start" | "end"; color: string }) {
  const id = `fade${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <View pointerEvents="none" style={[styles.fade, side === "start" ? styles.start : styles.end]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={side === "start" ? 1 : 0} />
            <Stop offset="1" stopColor={color} stopOpacity={side === "start" ? 0 : 1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * A horizontal scroller that fades whichever edge hides content, the app half of react's
 * `scroll-tray`: React Native has no mask, so a gradient in the tray's colour sits over the
 * hidden edge. Neither end fades while the row fits, and touch scrolls it by swiping.
 */
export function FadingScrollView({
  fadeColor,
  radius = 0,
  style,
  contentContainerStyle,
  children,
}: FadingScrollViewProps) {
  const [edges, setEdges] = useState<Edges>({ start: false, end: false });
  const box = useRef({ offset: 0, width: 0, content: 0 });
  const update = () => {
    const { offset, width, content } = box.current;
    const start = offset > 1;
    const end = offset < content - width - 1;
    setEdges((previous) => (previous.start === start && previous.end === end ? previous : { start, end }));
  };
  return (
    <View style={[styles.frame, radius > 0 && { borderRadius: radius, overflow: "hidden" }, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        style={styles.scroller}
        contentContainerStyle={contentContainerStyle}
        onLayout={(event: LayoutChangeEvent) => {
          box.current.width = event.nativeEvent.layout.width;
          update();
        }}
        onContentSizeChange={(width: number) => {
          box.current.content = width;
          update();
        }}
        onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => {
          box.current.offset = event.nativeEvent.contentOffset.x;
          update();
        }}
      >
        {children}
      </ScrollView>
      {edges.start ? <EdgeFade side="start" color={fadeColor} /> : null}
      {edges.end ? <EdgeFade side="end" color={fadeColor} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: "relative", minWidth: 0 },
  // React Native's ScrollView ships `flexGrow: 1`; in an auto-height column that stretches the tray.
  scroller: { flexGrow: 0 },
  fade: { position: "absolute", top: 0, bottom: 0, width: FADE },
  start: { left: 0 },
  end: { right: 0 },
});
