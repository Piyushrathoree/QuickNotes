import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { activeBlockFormat, blockFormats, inlineFormats, type MarkdownFormat } from '../../../../src/lib/markdownEditing';
import { useAppTheme } from '../lib/theme';
import { Icon, Label, type IconName } from './chrome';

const blockIcons: Partial<Record<MarkdownFormat, IconName>> = {
  bullet: 'bullet', ordered: 'ordered', task: 'task', quote: 'quote', table: 'table',
  indent: 'indent', outdent: 'outdent',
};

const listDepthFormats = [
  { format: 'indent', label: 'Indent list item' },
  { format: 'outdent', label: 'Outdent list item' },
] as const;

export function FormatPanel({ active, compact, onClose, onChoose }: {
  active: ReturnType<typeof activeBlockFormat>;
  compact: boolean;
  onClose: () => void;
  onChoose: (format: MarkdownFormat) => void;
}) {
  const { colors } = useAppTheme();
  const formats = compact ? [...blockFormats, ...listDepthFormats] : blockFormats;

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Pressable accessible={false} importantForAccessibility="no" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: colors.canvas, borderColor: colors.line }]}>
        <ScrollView keyboardShouldPersistTaps="always" bounces={false} showsVerticalScrollIndicator
          contentContainerStyle={styles.content}>
          <View style={[styles.inline, { borderBottomColor: colors.line }]}>
            {inlineFormats.map(({ format, label }) => (
              <Pressable key={format} accessibilityRole="button" accessibilityLabel={label}
                onPress={() => onChoose(format)} style={({ pressed }) => [
                  styles.inlineButton, pressed && { backgroundColor: colors.selection },
                ]}>
                <Icon name={format} color={colors.ink} size={19} />
              </Pressable>
            ))}
            <Pressable accessibilityRole="button" accessibilityLabel="Close formatting" onPress={onClose}
              style={({ pressed }) => [styles.inlineButton, pressed && { backgroundColor: colors.selection }]}>
              <Icon name="close" color={colors.muted} size={17} />
            </Pressable>
          </View>
          {formats.map(({ format, label }) => {
            const current = format === active;
            const glyph = current ? 'check' : blockIcons[format];
            const heading = format === 'heading' || format === 'subheading' || format === 'smallHeading';
            const isCommand = format === 'table' || format === 'indent' || format === 'outdent';
            return (
              <Pressable key={format} accessibilityRole="button" accessibilityLabel={label}
                accessibilityState={isCommand ? undefined : { selected: current }}
                onPress={() => onChoose(format)} style={({ pressed }) => [
                  styles.row, (current || pressed) && { backgroundColor: pressed ? colors.selection : colors.subtle },
                ]}>
                <View style={styles.mark}>
                  {glyph && <Icon name={glyph} color={current ? colors.ink : colors.muted} size={17} />}
                </View>
                <Label strong={heading} style={[
                  styles.label,
                  format === 'heading' && styles.heading,
                  format === 'subheading' && styles.subheading,
                ]}>{label}</Label>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', padding: 6 },
  panel: { alignSelf: 'flex-start', width: '100%', maxWidth: 284, flexShrink: 1, borderWidth: 1, borderRadius: 14, overflow: 'hidden', elevation: 6 },
  content: { padding: 5 },
  inline: { flexDirection: 'row', gap: 1, paddingBottom: 4, marginBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  inlineButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 8, paddingVertical: 4, gap: 9, borderRadius: 8 },
  mark: { width: 22, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14, flexShrink: 1 },
  heading: { fontSize: 19 },
  subheading: { fontSize: 16 },
});
