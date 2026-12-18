/** Pure helpers for the JSON, action and override handling of the preview. */

/** High-frequency events: still bound, but hidden from logs and tucked under "More events". */
export const isNoisyAction = (name: string) =>
  /^on(Layout|TextLayout|Measure|Metrics|ItemSizeChanged|Scroll|ContentSizeChange|MomentumScroll|Touch|Responder|MoveShouldSet|StartShouldSet|Press(In|Out|Move)|Pointer|Hover|Mouse|CSS|Selection|Progress|ViewableItemsChanged)/.test(
    name
  );

/** Auto handlers skip responder negotiation props: returning undefined would change behavior. */
export const isLoggedAction = (name: string) =>
  /^on[A-Z]/.test(name) && !/Should|Request/.test(name);

type JsonParse = { ok: true; value: unknown } | { ok: false; error: string };

/** iOS smart punctuation turns typed quotes into curly ones; JSON needs straight quotes. */
export const normalizeQuotes = (text: string) =>
  text.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

/** Empty text means "unset"; everything else must be valid JSON (no eval). */
export const parseJson = (text: string): JsonParse => {
  if (!text.trim()) return { ok: true, value: undefined };
  try {
    return { ok: true, value: JSON.parse(normalizeQuotes(text)) };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
};

export const formatJson = (value: unknown) =>
  value === undefined ? '' : (JSON.stringify(value, null, 2) ?? '');

/** True for plain JSON data; false for functions, React elements and class instances. */
export const isJsonSafe = (value: unknown): boolean => {
  if (value === null) return true;
  if (Array.isArray(value)) return value.every(isJsonSafe);
  if (typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return false;
    if ('$$typeof' in (value as object)) return false;
    return Object.values(value as object).every(isJsonSafe);
  }
  return ['string', 'number', 'boolean'].includes(typeof value);
};

/** Splits overrides into editable JSON initial values and fixed (read-only) props. */
export const splitOverrides = (overrides: Record<string, unknown> = {}) => {
  const editable: Record<string, unknown> = {};
  const fixed: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(overrides))
    (isJsonSafe(value) ? editable : fixed)[name] = value;
  return { editable, fixed };
};

/** Readable name for React/RN synthetic events, e.g. `PressEvent { x: 12, y: 30 }`. */
const describeEvent = (value: object): string | null => {
  const event = value as {
    nativeEvent?: { locationX?: number; locationY?: number };
    _type?: unknown;
    type?: unknown;
  };
  if (!('nativeEvent' in event) && typeof event._type !== 'string') return null;
  const type = String(event._type ?? event.type ?? '');
  const native = event.nativeEvent;
  const press = /press|responder|touch|click/i.test(type) || !type;
  const at =
    typeof native?.locationX === 'number' &&
    typeof native.locationY === 'number'
      ? ` { x: ${Math.round(native.locationX)}, y: ${Math.round(native.locationY)} }`
      : '';
  return `${press ? 'PressEvent' : type ? `${type}Event` : 'Event'}${at}`;
};

/** One argument as text: primitives as-is, events by name, objects as compact JSON. */
const summarizeArg = (arg: unknown): string => {
  if (typeof arg === 'string') return arg;
  if (typeof arg === 'function') return '[fn]';
  if (arg === null || typeof arg !== 'object') return String(arg);
  const seen = new WeakSet<object>();
  return (
    JSON.stringify(arg, (_key, value) => {
      if (value && typeof value === 'object') {
        const event = describeEvent(value);
        if (event) return event;
        if (seen.has(value)) return '[circular]';
        seen.add(value);
      }
      if (typeof value === 'function') return '[fn]';
      if (typeof value === 'bigint' || typeof value === 'symbol')
        return String(value);
      return value;
    }) ?? String(arg)
  );
};

/** Short, never-throwing, human-readable summary of handler arguments. */
export const summarizeArgs = (args: unknown[], max = 80) => {
  try {
    const text = args
      .map((arg) =>
        arg && typeof arg === 'object'
          ? (describeEvent(arg) ?? summarizeArg(arg))
          : summarizeArg(arg)
      )
      .join(', ');
    return text.length > max ? `${text.slice(0, max)}...` : text;
  } catch {
    return '[unserializable]';
  }
};

const VISIBILITY_PROPS = ['visible', 'open', 'isOpen', 'isVisible', 'show'];

/** Callbacks a component fires to ask to be closed. */
export const isCloseAction = (name: string) =>
  name === 'onDismiss' || name === 'onClose' || name === 'onRequestClose';

/** The boolean prop that closes the component when set to false, if it declares one. */
export const closeUpdate = (
  handler: string,
  propNames: ReadonlySet<string>
): [prop: string, value: false] | undefined => {
  const prop = VISIBILITY_PROPS.find((name) => propNames.has(name));
  return prop && isCloseAction(handler) ? [prop, false] : undefined;
};

/**
 * Which controlled prop a handler call should write back to, e.g.
 * `onValueChange(true)` -> `value = true`. Only props the component declares.
 */
export const controlledUpdate = (
  handler: string,
  args: unknown[],
  propNames: ReadonlySet<string>
): [prop: string, value: unknown] | undefined => {
  const pick = (value: unknown, ...candidates: string[]) => {
    const prop = candidates.find((name) => propNames.has(name));
    return prop ? ([prop, value] as [string, unknown]) : undefined;
  };
  if (isCloseAction(handler)) return closeUpdate(handler, propNames);
  if (handler === 'onOpen') return pick(true, 'visible');
  if (!args.length || !isJsonSafe(args[0])) return undefined;
  if (handler === 'onChangeText') return pick(args[0], 'value', 'text');
  if (handler === 'onSelect') return pick(args[0], 'selected', 'value');
  if (handler === 'onChange') return pick(args[0], 'value');
  const match = /^on([A-Z]\w*)Change$/.exec(handler);
  if (!match) return undefined;
  const [first = '', ...rest] = match[1] as string;
  return pick(args[0], first.toLowerCase() + rest.join(''));
};
