import { bookShortName, splitForHighlight } from '@tehqeqat/core';
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppText, UrduText } from '@/components/ui/primitives';
import { listSeparator } from '@/i18n';
import { useColors, useT } from '@/providers/app-providers';
import { space } from '@/theme/tokens';

import { RulingTag } from './ruling-tag';

export interface HadithCardItem {
  slug: string;
  title: string;
  book: string;
  chapter: string | null;
  /** The ruling text, shown under the title as on the website's results. */
  hukm?: string | null;
  /** The ruling's category, for its label and colour. */
  ruling?: string | null;
  page?: number | null;
  /** The reader's own note, in their collection. */
  note?: string;
}

// Some ruling texts already begin with «حکم:»; the label is then not repeated.
export const HAS_HUKM_LABEL = /^\s*حکم\s*:/;

/** One narration in a list: title (with highlights), ruling, book and page. Divided by a hairline. */
export const HadithCard = memo(function HadithCard({
  item,
  tokens,
  chapterName,
  query,
}: {
  item: HadithCardItem;
  tokens?: readonly string[];
  chapterName?: string;
  query?: string;
}) {
  const { colors } = useColors();
  const { t, lang } = useT();
  const segs = tokens?.length ? splitForHighlight(item.title, tokens) : null;
  // What the row shows, in reading order, so a screen reader hears the ruling and book too.
  const ruling = item.hukm ? (HAS_HUKM_LABEL.test(item.hukm) ? item.hukm : `${t('hadith.hukmPrefix')} ${item.hukm}`) : null;
  const place = [bookShortName(item.book) ?? item.book, item.page ? t('hadith.page', { page: item.page }) : null, chapterName]
    .filter(Boolean)
    .join(listSeparator(lang));
  const label = [item.title, ruling, place, item.note].filter(Boolean).join('۔ ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() =>
        router.push({ pathname: '/hadith/[slug]', params: query ? { slug: item.slug, q: query } : { slug: item.slug } })
      }
      style={({ pressed }) => [styles.row, { borderBottomColor: colors.separator }, pressed && { backgroundColor: colors.surface }]}>
      <UrduText size="lead" numberOfLines={3}>
        {segs
          ? segs.map((s, i) =>
              s.hit ? (
                <Text key={i} style={{ backgroundColor: colors.highlight, color: colors.highlightText }}>
                  {s.text}
                </Text>
              ) : (
                s.text
              ),
            )
          : item.title}
      </UrduText>
      {ruling ? (
        <AppText variant="caption" color="textSecondary" numberOfLines={2}>
          {ruling}
        </AppText>
      ) : null}
      {item.note ? (
        <AppText variant="caption" color="footnote" numberOfLines={3}>
          {item.note}
        </AppText>
      ) : null}
      <View style={styles.meta}>
        <RulingTag ruling={item.ruling} />
        <AppText variant="caption" color="textMuted" numberOfLines={2} style={styles.shrink}>
          {place}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { paddingVertical: space.lg, gap: space.xs, borderBottomWidth: StyleSheet.hairlineWidth },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md, rowGap: space.xs, marginTop: space.xs },
  shrink: { flexShrink: 1 },
});
