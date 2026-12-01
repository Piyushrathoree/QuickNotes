"use client";

import { ArrowDown01Icon, Tick02Icon, TextFontIcon, TextSmallcapsIcon } from "@hugeicons/core-free-icons";
import { Select } from "radix-ui";
import type { IconSvgElement } from "@hugeicons/react";

import { applyFont, applySize } from "@/components/appearance";
import { Icon } from "@/components/Icon";
import { ThemeRow } from "@/components/ThemeButton";
import { usePrefs } from "@/lib/store/prefs";
import type { UiPrefs } from "@/lib/types";

type Font = UiPrefs["font"];
type Size = UiPrefs["size"];

const fonts: Record<Font, string> = { hand: "Hand", sans: "Sans", serif: "Serif", mono: "Mono" };
const sizes: Record<Size, string> = { small: "Small", medium: "Medium", large: "Large", xlarge: "Extra large" };

function WritingChoice<T extends string>({ icon, label, options, value, onChange }: {
  icon: IconSvgElement;
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <Select.Root value={value} onValueChange={(next) => onChange(next as T)}>
      <Select.Trigger
        aria-label={label}
        className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-sm text-secondary-foreground outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=open]:bg-selected pointer-coarse:min-h-11"
      >
        <Icon icon={icon} className="text-muted-foreground" />
        <span className="flex-1">{label}</span>
        <span className="text-foreground"><Select.Value /></span>
        <Select.Icon asChild>
          <Icon icon={ArrowDown01Icon} className="size-3.5 text-muted-foreground" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          align="end"
          sideOffset={5}
          collisionPadding={8}
          className="z-50 min-w-40 max-h-(--radix-select-content-available-height) overflow-hidden rounded-xl border border-border bg-pad p-1 text-foreground shadow-menu"
        >
          <Select.Viewport>
            {Object.entries<string>(options).map(([option, name]) => (
              <Select.Item key={option} value={option}
                className="flex min-h-9 cursor-pointer items-center justify-between gap-4 rounded-lg px-2.5 text-sm outline-none data-highlighted:bg-hover data-[state=checked]:bg-selected pointer-coarse:min-h-11">
                <Select.ItemText>{name}</Select.ItemText>
                <Select.ItemIndicator asChild>
                  <Icon icon={Tick02Icon} className="size-4" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function WritingSettings() {
  const { prefs, updatePrefs } = usePrefs();

  return (
    <section aria-label="Appearance" className="max-h-[45dvh] overflow-y-auto overscroll-contain pt-2 pb-1">
      <h2 className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">Appearance</h2>
      <WritingChoice icon={TextFontIcon} label="Writing font" options={fonts} value={prefs.font} onChange={(font) => {
        updatePrefs({ font });
        applyFont(font);
      }} />
      <WritingChoice icon={TextSmallcapsIcon} label="Text size" options={sizes} value={prefs.size} onChange={(size) => {
        updatePrefs({ size });
        applySize(size);
      }} />
      <ThemeRow />
    </section>
  );
}
