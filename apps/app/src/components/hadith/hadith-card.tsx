import { splitForHighlight } from '@tehqeqat/core';
import { router } from 'expo-router';
import { memo } from 'react';
import { Text } from 'react-native';

import { AppText, Card, UrduText } from '@/components/ui/primitives';
import { listSeparator } from '@/i18n';
import { useColors, useT } from '@/providers/app-providers';

export interface HadithCardItem {
  slug: string;
  title: string;
  book: string;
  chapter: string | null;
  /** The ruling text, shown under the title as on the website's results. */
  hukm?: string | null;
}

// Some ruling texts already begin with «حکم:»; the label is then not repeated.
export const HAS_HUKM_LABEL = /^\s*حکم\s*:/;

/** The website's result card: title (with highlights), ruling, book, chapter. */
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
  // What the card shows, in reading order, so a screen reader hears the ruling and book too.
  const ruling = item.hukm ? (HAS_HUKM_LABEL.test(item.hukm) ? item.hukm : `${t('hadith.hukmPrefix')} ${item.hukm}`) : null;
  const label = [item.title, ruling, item.book, chapterName].filter(Boolean).join('۔ ');
  return (
    <Card
      accessibilityLabel={label}
      onPress={() =>
        router.push({ pathname: '/hadith/[slug]', params: query ? { slug: item.slug, q: query } : { slug: item.slug } })
      }>
      <UrduText numberOfLines={4}>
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
      {item.hukm ? (
        <AppText variant="caption" color="textSecondary" numberOfLines={3}>
          {HAS_HUKM_LABEL.test(item.hukm) ? null : (
            <>
              <AppText variant="caption" color="primary" weight="bold">
                {t('hadith.hukmPrefix')}
              </AppText>{' '}
            </>
          )}
          {item.hukm}
        </AppText>
      ) : null}
      {/* Plain text, not badges: the whole card is the one thing to tap. */}
      <AppText variant="caption" color="textMuted" numberOfLines={2}>
        {[item.book, chapterName].filter(Boolean).join(listSeparator(lang))}
      </AppText>
    </Card>
  );
});

