import type { Book } from '@tehqeqat/core';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/primitives';
import { useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

import { BookCover } from './book-cover';

export const openBook = (book: Book) => router.push({ pathname: '/books/[book]', params: { book: book.name } });

function Volume({ book, index, width }: { book: Book; index: number; width: number }) {
  const { t } = useT();
  const count = t('books.count', { count: book.count });
  return (
    <Pressable
      onPress={() => openBook(book)}
      accessibilityRole="button"
      accessibilityLabel={`${book.name}، ${count}`}
      style={({ pressed }) => [styles.volume, { width }, pressed && styles.pressed]}>
      <BookCover index={index} volume={book.volume_no} width={width} />
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {count}
      </AppText>
    </Pressable>
  );
}

/** The series in one row that scrolls to the screen's edges. */
export function BookRail({ books }: { books: readonly Book[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.rail}>
      {books.map((b, i) => (b.is_series ? <Volume key={b.id} book={b} index={i} width={102} /> : null))}
    </ScrollView>
  );
}

/** The series standing on a shelf, three across on a phone. */
export function BookShelf({ books }: { books: readonly Book[] }) {
  const [width, setWidth] = useState(0);
  const across = Math.max(3, Math.floor((width + space.lg) / (130 + space.lg)));
  const each = Math.floor((width - space.lg * (across - 1)) / across);
  return (
    <View style={styles.shelf} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 ? books.map((b, i) => (b.is_series ? <Volume key={b.id} book={b} index={i} width={each} /> : null)) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  volume: { alignItems: 'center', gap: space.sm },
  pressed: { opacity: 0.75 },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  rail: { gap: space.lg, paddingHorizontal: space.lg, paddingBottom: space.md },
  shelf: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg, rowGap: space.xl },
});
