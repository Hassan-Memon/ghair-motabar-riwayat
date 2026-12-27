import { ScreenScroll } from '@/components/ui/primitives';
import { ReadingSettings } from '@/components/ui/reading-settings';

/** Sheet: theme, face and size, changed while the narration stays in view behind it. */
export default function TextOptionsScreen() {
  return (
    <ScreenScroll>
      <ReadingSettings />
    </ScreenScroll>
  );
}
