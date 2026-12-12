import { parseRichText, type AboutImage, type AboutSection } from '@tehqeqat/core';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View, type ScrollView } from 'react-native';

import { Accordion } from '@/components/hadith/accordion';
import { RichText } from '@/components/hadith/rich-text';
import { AppText, Card, Group, ListRow, ScreenScroll, SectionTitle, UrduText } from '@/components/ui/primitives';
import { aboutImages, aboutPage as page } from '@/features/about/content';
import { useChapters } from '@/hooks/queries';
import { CONTACT, ltr } from '@/lib/contact';
import { openExternal } from '@/lib/open-external';
import { useColors, useT } from '@/providers/app-providers';
import { radius, space } from '@/theme/tokens';

const INTRO_CHAPTER = 'مقدمات-و-تعارف';

const openFootnote = (id: string, label: string) =>
  router.push({
    pathname: '/footnote',
    params: { slug: 'about', id, label, kind: 'about' },
  });

/** A section body: parsed only when its accordion opens. */
function SectionBody({ html, size }: { html: string; size?: number }) {
  const blocks = useMemo(() => parseRichText(html), [html]);
  return <RichText blocks={blocks} size={size} onFootnote={openFootnote} />;
}

/** A bundled scan at the full width of its card, in its own proportions. */
function Scan({ image, label }: { image: AboutImage; label?: string }) {
  const { colors } = useColors();
  const source = aboutImages[image.file];
  if (!source) return null;
  return (
    // A tap opens the page full screen, as the website's caption «پڑھنے کے لیے کسی صفحے پر کلک کریں» says.
    <Pressable
      style={styles.scan}
      accessibilityRole="button"
      accessibilityLabel={image.alt}
      onPress={() => router.push({ pathname: '/scan', params: { file: image.file } })}>
      <Image
        source={source}
        style={[
          styles.scanImage,
          {
            aspectRatio: image.width / image.height,
            backgroundColor: colors.surfaceSunken,
          },
        ]}
        contentFit="contain"
        accessible={false}
      />
      {label ? (
        <UrduText size="caption" color="textSecondary" style={styles.center}>
          {label}
        </UrduText>
      ) : null}
    </Pressable>
  );
}

export default function AboutScreen() {
  const { t } = useT();
  const { colors } = useColors();
  const chapters = useChapters();
  const intro = chapters.data?.find((c) => c.slug === INTRO_CHAPTER);

  // Contents: tapping a heading opens its section and scrolls to it.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const body = useRef<ComponentRef<typeof View>>(null);
  const targets = useRef<Record<string, ComponentRef<typeof View> | null>>({});
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const setSectionOpen = useCallback((id: string, on: boolean) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);
  // Measured when tapped, against the one view that holds the whole page: images loading and
  // sections opening above move everything, and web reports layout only when a size changes.
  const goTo = (id: string) => {
    setSectionOpen(id, true);
    const target = targets.current[id];
    if (!target || !body.current) return;
    // Opening a section does not move it: its body grows below the heading.
    target.measureLayout(body.current, (_x, y) =>
      scroll.current?.scrollTo({
        y: Math.max(0, y - space.sm),
        animated: true,
      }),
    );
  };
  const register = useCallback((id: string, el: ComponentRef<typeof View> | null) => {
    targets.current[id] = el;
  }, []);

  const m = page.muqaddima;
  const two = page.partTwo;
  const partTwoSections = [two.introduction, two.explanations].filter((s): s is AboutSection => s !== null);
  const contents: { id: string; label: string }[] = [
    ...(page.endorsements.items.length ? [{ id: page.endorsements.id, label: page.endorsements.heading }] : []),
    ...m.sections.map((s) => ({ id: s.id, label: s.heading })),
    ...(m.references ? [{ id: m.references.id, label: m.references.heading }] : []),
    ...partTwoSections.map((s) => ({ id: s.id, label: s.heading })),
  ];

  const sectionAccordion = (s: AboutSection, size?: number) => (
    <View key={s.id} ref={(el) => register(s.id, el)}>
      <Accordion urduTitle={s.heading} open={open.has(s.id)} onToggle={(on) => setSectionOpen(s.id, on)}>
        <SectionBody html={s.html} size={size} />
      </Accordion>
    </View>
  );

  return (
    <ScreenScroll ref={scroll}>
      <View ref={body} style={styles.body}>
        <Card>
          <UrduText size="headline" color="primary">
            {t('appName')}
          </UrduText>
          <AppText>{t('about.body')}</AppText>
        </Card>

        {/* The website's About page, bundled. */}
        <Card>
          {page.kicker ? (
            <UrduText size="caption" color="textSecondary">
              {page.kicker}
            </UrduText>
          ) : null}
          <UrduText size="display" color="primary" accessibilityRole="header">
            {page.title}
          </UrduText>
          {page.paragraphs.map((p, i) => (
            <UrduText key={i} color={i === 0 ? 'text' : 'textSecondary'}>
              {p}
            </UrduText>
          ))}
          {page.stats.length ? (
            <View style={styles.stats}>
              {page.stats.map((s) => (
                <View key={s.label} style={[styles.stat, { backgroundColor: colors.primarySoft }]}>
                  <AppText variant="title" color="primarySoftText" weight="bold">
                    {s.value}
                  </AppText>
                  <UrduText size="caption" color="primarySoftText" style={styles.center}>
                    {s.label}
                  </UrduText>
                </View>
              ))}
            </View>
          ) : null}
          {page.cover ? (
            <View style={styles.cover}>
              <Scan image={page.cover} />
            </View>
          ) : null}
          <AppText variant="caption" color="textMuted">
            {t('about.fromWebsite')}
          </AppText>
        </Card>

        <Group>
          {intro ? (
            <ListRow
              icon={{ ios: 'book', android: 'menu_book', web: 'menu_book' }}
              label={t('about.intro')}
              detail={intro.description ?? undefined}
              onPress={() =>
                router.push({
                  pathname: '/chapters/[slug]',
                  params: { slug: intro.slug },
                })
              }
            />
          ) : null}
          <ListRow
            icon={{ ios: 'globe', android: 'language', web: 'language' }}
            label={t('about.website')}
            detail="tehqeqatehadees.com"
            onPress={() => openExternal('https://tehqeqatehadees.com')}
            last
          />
        </Group>

        {contents.length ? (
          <Accordion title={`${t('about.contents')} (${t('about.contentsCount', { n: contents.length })})`}>
            <View>
              {contents.map((c, i) => (
                <ListRow key={c.id} label={c.label} onPress={() => goTo(c.id)} last={i === contents.length - 1} />
              ))}
            </View>
          </Accordion>
        ) : null}

        {page.endorsements.items.length ? (
          <View style={styles.part} ref={(el) => register(page.endorsements.id, el)}>
            <UrduText size="headline" color="primary" accessibilityRole="header">
              {page.endorsements.heading}
            </UrduText>
            {page.endorsements.description ? (
              <UrduText color="textSecondary">{page.endorsements.description}</UrduText>
            ) : null}
            {page.endorsements.items.map((e) => (
              <Card key={e.heading}>
                <UrduText size="title" color="primary" accessibilityRole="header">
                  {e.heading}
                </UrduText>
                {e.lines.map((l) => (
                  <UrduText key={l} size="caption" color="textSecondary">
                    {l}
                  </UrduText>
                ))}
                {e.images.map((img) => (
                  <Scan key={img.file} image={img} label={img.alt} />
                ))}
              </Card>
            ))}
            {page.endorsements.source ? (
              <UrduText size="caption" color="textMuted" style={styles.center}>
                {page.endorsements.source}
              </UrduText>
            ) : null}
          </View>
        ) : null}

        {m.sections.length ? (
          <View style={styles.part}>
            <UrduText size="headline" color="primary" accessibilityRole="header">
              {m.heading}
            </UrduText>
            {m.description ? <UrduText color="textSecondary">{m.description}</UrduText> : null}
            {m.sections.map((s) => sectionAccordion(s))}
            {m.references ? sectionAccordion(m.references, 16) : null}
          </View>
        ) : null}

        {partTwoSections.length ? (
          <View style={styles.part}>
            <UrduText size="headline" color="primary" accessibilityRole="header">
              {two.heading}
            </UrduText>
            {two.description ? <UrduText color="textSecondary">{two.description}</UrduText> : null}
            {partTwoSections.map((s) => sectionAccordion(s))}
            {two.source ? (
              <UrduText size="caption" color="textMuted" style={styles.center}>
                {two.source}
              </UrduText>
            ) : null}
          </View>
        ) : null}

        <SectionTitle>{t('about.contact')}</SectionTitle>
        <Group>
          <ListRow
            icon={{ ios: 'phone', android: 'call', web: 'call' }}
            label={t('about.contactName')}
            detail={ltr(CONTACT.phoneDisplay)}
            onPress={() => openExternal(`tel:${CONTACT.phone}`)}
          />
          <ListRow
            icon={{ ios: 'envelope', android: 'mail', web: 'mail' }}
            label={t('about.email')}
            detail={ltr(CONTACT.email)}
            onPress={() => openExternal(`mailto:${CONTACT.email}`)}
          />
          <ListRow
            icon={{ ios: 'text.bubble', android: 'feedback', web: 'feedback' }}
            label={t('about.feedback')}
            detail={t('about.feedbackHint')}
            onPress={() => openExternal(CONTACT.feedbackForm)}
            last
          />
        </Group>
        <AppText variant="caption" color="textMuted">
          {t('about.privacy')}
        </AppText>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.lg },
  part: { gap: space.sm },
  center: { textAlign: 'center' },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.sm,
    borderRadius: radius.md,
  },
  cover: { width: '60%', alignSelf: 'center', marginTop: space.sm },
  scan: { gap: space.xs, marginTop: space.xs },
  scanImage: { width: '100%', borderRadius: radius.sm },
});
