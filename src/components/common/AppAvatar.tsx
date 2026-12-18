import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { AppText } from './AppText';

export interface AppAvatarProps {
  /** Name (or e-mail) the initials come from when there is no picture. */
  name: string;
  /** A picture (for example the business logo). */
  uri?: string;
  size?: number;
}

/** Up to two capital letters: "Ramesh Patel" -> "RP", "shree@x.com" -> "S", "ramesh.patel@x.com" -> "RP". */
export const initialsOf = (name: string): string => {
  const words = name
    .trim()
    .split('@')[0] // for an e-mail address only the part before @ counts
    .split(/[\s._-]+/)
    .filter(Boolean);
  if (words.length === 0) {
    return '?';
  }
  const first = Array.from(words[0])[0] ?? '';
  const second = words.length > 1 ? Array.from(words[1])[0] ?? '' : '';
  return (first + second).toUpperCase();
};

/** Round picture or initials. Decorative: the name is always shown next to it. */
export function AppAvatar({ name, uri, size = 56 }: AppAvatarProps) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[styles.box, box]} accessibilityElementsHidden>
      {uri ? (
        <Image source={{ uri }} style={styles.image} resizeMode="contain" />
      ) : (
        <AppText variant="cardTitle" color="primary">
          {initialsOf(name)}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '100%', height: '100%' },
});
