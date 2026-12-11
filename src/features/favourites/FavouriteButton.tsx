import React from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { theme } from '../../theme';

type FavouriteButtonProps = {
  saved: boolean;
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  size?: number;
};

export default function FavouriteButton({
  saved,
  label,
  onPress,
  style,
  size = 19,
}: FavouriteButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  function handlePress() {
    scale.set(
      withSequence(
        withTiming(0.72, { duration: 80 }),
        withSpring(1, { damping: 6, stiffness: 360 }),
      ),
    );
    onPress();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: saved }}
      onPress={handlePress}
      style={[styles.button, style]}
    >
      <Animated.View style={animatedStyle}>
        <Feather
          name="heart"
          size={size}
          color={saved ? theme.colors.primary : theme.colors.muted}
          fill={saved ? theme.colors.primary : 'transparent'}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
  },
});
