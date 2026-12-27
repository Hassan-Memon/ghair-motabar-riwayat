import { findFootnote } from '@tehqeqat/core';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { RichText } from '@/components/hadith/rich-text';
import { ScreenScroll } from '@/components/ui/primitives';
import { EmptyState, ListSkeleton } from '@/components/ui/states';
import { aboutFootnote } from '@/features/about/content';
import { useHadith, useNarrator } from '@/hooks/queries';
import { formatNumber } from '@/i18n';
import { useT } from '@/providers/app-providers';

/** Sheet with one reference, opened from a footnote mark in the text. */
export default function FootnoteScreen() {
  const { slug, id, label, kind } = useLocalSearchParams<{
    slug: string;
    id: string;
    label?: string;
    kind?: 'narrator' | 'about';
  }>();
  const { t, lang } = useT();
  // The screen that opened this sheet has already loaded (and cached) its document.
  const hadith = useHadith(slug, !kind);
  const narrator = useNarrator(slug, kind === 'narrator');
  const doc = kind === 'narrator' ? narrator : hadith;
  // The About page's مقدمہ is bundled with the app, not in the database.
  const about = kind === 'about';
  const blocks = useMemo(
    () => (about ? aboutFootnote(id) : doc.data ? findFootnote(doc.data.referenceBlocks, id) : []),
    [about, doc.data, id],
  );

  return (
    <>
      <Stack.Screen options={{ title: label ? t('hadith.footnote', { n: formatNumber(lang, label) }) : t('hadith.references') }} />
      {!about && doc.isPending ? (
        <ListSkeleton rows={1} />
      ) : blocks.length === 0 ? (
        <EmptyState icon={{ ios: 'doc.questionmark', android: 'help', web: 'help' }} title={t('common.notFound')} />
      ) : (
        <ScreenScroll>
          <RichText blocks={blocks} size={17} />
        </ScreenScroll>
      )}
    </>
  );
}
