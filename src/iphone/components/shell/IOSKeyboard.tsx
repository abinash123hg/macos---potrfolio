import React from 'react';
import { ChevronDown, Delete, Globe, ArrowBigUp } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { sound } from '../../utils/audioHaptics';

type KeyMode = 'letters' | 'numbers' | 'symbols';

const LETTER_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
];

const NUMBER_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
  ['.', ',', '?', '!', "'"]
];

const SYMBOL_ROWS: string[][] = [
  ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='],
  ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '•'],
  ['.', ',', '?', '!', "'"]
];

const SUGGESTIONS = ['Thanks', 'Sounds good', 'On my way'];

const isTypingField = (node: EventTarget | null): node is HTMLInputElement | HTMLTextAreaElement => {
  if (!(node instanceof HTMLElement)) return false;
  if (node.isContentEditable) return false;
  if (node instanceof HTMLTextAreaElement) return true;
  if (!(node instanceof HTMLInputElement)) return false;
  return !['range', 'checkbox', 'radio', 'color', 'file', 'submit', 'button'].includes(node.type);
};

const applyValue = (input: HTMLInputElement | HTMLTextAreaElement, value: string, caret: number) => {
  const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(input, value);
  input.setSelectionRange(caret, caret);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

export const IOSKeyboard: React.FC = () => {
  const { theme, setKeyboardVisible, activeApp, isAppSwitcherOpen } = useOSStore();
  const isDark = theme === 'dark';
  const [target, setTarget] = React.useState<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [mode, setMode] = React.useState<KeyMode>('letters');
  const [shift, setShift] = React.useState(true);
  const [caps, setCaps] = React.useState(false);
  const lastShiftTap = React.useRef(0);
  const hostRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    // The simulator only draws its own keyboard on pointer-precise desktops;
    // on a real phone the OS keyboard is the correct one and two would fight.
    const supportsCustomKeyboard = () => window.matchMedia('(pointer: fine)').matches;

    const onFocusIn = (event: FocusEvent) => {
      if (!supportsCustomKeyboard()) return;
      if (!isTypingField(event.target)) return;
      if (!(event.target as HTMLElement).closest('.ios-device-viewport')) return;
      setTarget(event.target);
      setMode('letters');
      setShift(true);
      setCaps(false);
    };

    const onFocusOut = (event: FocusEvent) => {
      setTarget((prev) => (prev === event.target ? null : prev));
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  // Losing the field (app closed, switcher opened, input unmounted) hides it.
  React.useEffect(() => {
    if (target && !target.isConnected) setTarget(null);
  }, [target, activeApp]);

  React.useEffect(() => {
    if (isAppSwitcherOpen) {
      target?.blur();
      setTarget(null);
    }
  }, [isAppSwitcherOpen, target]);

  const visible = Boolean(target);

  // Mirror visibility into the store only when it changes. The store hands out a
  // fresh action identity per render, so depending on it here would re-fire the
  // effect on every render and loop forever.
  React.useEffect(() => {
    setKeyboardVisible(visible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  React.useEffect(() => () => setKeyboardVisible(false), []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible || !target) return null;

  const insert = (text: string) => {
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? start;
    const next = target.value.slice(0, start) + text + target.value.slice(end);
    applyValue(target, next, start + text.length);
    sound.keyboardType();
  };

  const backspace = () => {
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? start;
    if (start === end && start === 0) return;
    const from = start === end ? start - 1 : start;
    const next = target.value.slice(0, from) + target.value.slice(end);
    applyValue(target, next, from);
    sound.keyboardType();
  };

  const pressLetter = (letter: string) => {
    const upper = caps || shift;
    insert(upper ? letter.toUpperCase() : letter);
    if (shift && !caps) setShift(false);
  };

  const pressShift = () => {
    const now = Date.now();
    if (shift && now - lastShiftTap.current < 320) {
      setCaps(true);
      setShift(true);
    } else if (shift) {
      setShift(false);
      setCaps(false);
    } else {
      setShift(true);
    }
    lastShiftTap.current = now;
    sound.keyboardType();
  };

  const submit = () => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })
    );
  };

  const dismiss = () => {
    target.blur();
    setTarget(null);
  };

  const rows = mode === 'letters' ? LETTER_ROWS : mode === 'numbers' ? NUMBER_ROWS : SYMBOL_ROWS;
  const letterKey = isDark
    ? 'bg-[#636366] text-white active:bg-[#7a7a7e]'
    : 'bg-white text-black active:bg-[#dfe0e4]';
  const specialKey = isDark
    ? 'bg-[#3a3a3c] text-white active:bg-[#515154]'
    : 'bg-[#adb3bc] text-black active:bg-[#c6cbd2]';
  const suggestion = isDark ? 'bg-[#3a3a3c] text-white' : 'bg-white text-black';

  return (
    <div
      ref={hostRef}
      data-testid="ios-keyboard"
      className="absolute bottom-0 inset-x-0 z-[111] select-none flex flex-col"
      style={{
        height: 'var(--ios-keyboard-height, 272px)',
        background: isDark ? 'rgba(30,30,32,0.97)' : 'rgba(209,211,217,0.97)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        boxShadow: '0 -1px 0 rgba(255,255,255,0.08)'
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-1">
        {SUGGESTIONS.map((word) => (
          <button
            key={word}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insert(`${target.value && !/\s$/.test(target.value) ? ' ' : ''}${word} `)}
            className={`flex-1 h-[30px] rounded-[6px] text-[13px] font-normal truncate px-2 ${suggestion}`}
          >
            {word}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-center gap-[7px] px-[5px] pb-1.5">
        {rows.map((row, rowIndex) => (
          <div key={`${mode}-${rowIndex}`} className="flex justify-center gap-[6px]">
            {mode === 'letters' && rowIndex === 2 && (
              <button
                type="button"
                aria-label="Shift"
                onMouseDown={(event) => event.preventDefault()}
                onClick={pressShift}
                className={`w-[42px] h-[42px] rounded-[6px] flex items-center justify-center shrink-0 ${specialKey}`}
              >
                <ArrowBigUp
                  className={`w-[18px] h-[18px] ${shift || caps ? 'fill-current' : ''}`}
                  strokeWidth={2}
                />
              </button>
            )}
            {row.map((key) => (
              <button
                key={`${mode}-${rowIndex}-${key}`}
                type="button"
                data-key={key}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => (mode === 'letters' ? pressLetter(key) : insert(key))}
                className={`flex-1 min-w-0 h-[42px] rounded-[6px] text-[17px] font-normal lowercase ${letterKey}`}
                style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.28)' }}
              >
                {mode === 'letters' && (shift || caps) ? key.toUpperCase() : key}
              </button>
            ))}
            {mode === 'letters' && rowIndex === 2 && (
              <button
                type="button"
                aria-label="Delete"
                data-key="backspace"
                onMouseDown={(event) => event.preventDefault()}
                onClick={backspace}
                className={`w-[42px] h-[42px] rounded-[6px] flex items-center justify-center shrink-0 ${specialKey}`}
              >
                <Delete className="w-[19px] h-[19px]" strokeWidth={1.8} />
              </button>
            )}
            {mode !== 'letters' && rowIndex === 2 && (
              <button
                type="button"
                aria-label="Delete"
                data-key="backspace"
                onMouseDown={(event) => event.preventDefault()}
                onClick={backspace}
                className={`w-[42px] h-[42px] rounded-[6px] flex items-center justify-center shrink-0 ${specialKey}`}
              >
                <Delete className="w-[19px] h-[19px]" strokeWidth={1.8} />
              </button>
            )}
          </div>
        ))}

        <div className="flex justify-center gap-[6px]">
          <button
            type="button"
            aria-label={mode === 'letters' ? 'Numbers' : 'Letters'}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setMode(mode === 'letters' ? 'numbers' : 'letters');
              sound.keyboardType();
            }}
            className={`w-[42px] h-[42px] rounded-[6px] text-[13px] font-semibold shrink-0 ${specialKey}`}
          >
            {mode === 'letters' ? '123' : 'ABC'}
          </button>
          <button
            type="button"
            aria-label="More symbols"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setMode(mode === 'symbols' ? 'numbers' : 'symbols');
              sound.keyboardType();
            }}
            /*
              The globe key switches input language; the symbols key is a text
              key. Using a globe glyph for "#+=" was a straight mislabel.
            */
            className={`w-[42px] h-[42px] rounded-[6px] text-[13px] font-semibold shrink-0 ${specialKey}`}
          >
            {mode === 'symbols' ? '123' : '#+='}
          </button>
          <button
            type="button"
            aria-label="Space"
            data-key="space"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insert(' ')}
            /* iOS leaves the space bar blank. */
            className={`flex-1 h-[42px] rounded-[6px] ${letterKey}`}
            style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.28)' }}
          />

          <button
            type="button"
            aria-label="Return"
            data-key="return"
            onMouseDown={(event) => event.preventDefault()}
            onClick={submit}
            className={`w-[66px] h-[42px] rounded-[6px] text-[14px] font-medium shrink-0 ${specialKey}`}
          >
            return
          </button>
          <button
            type="button"
            aria-label="Hide keyboard"
            data-key="hide"
            onMouseDown={(event) => event.preventDefault()}
            onClick={dismiss}
            className={`w-[42px] h-[42px] rounded-[6px] flex items-center justify-center shrink-0 ${specialKey}`}
          >
            <ChevronDown className="w-[19px] h-[19px]" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <div className="h-[22px] shrink-0 flex items-end justify-center pb-[7px]">
        <span className="w-[134px] h-[5px] rounded-full bg-black/70 dark:bg-white/85" />
      </div>
    </div>
  );
};
