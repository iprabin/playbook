import {
  createElement,
  type ComponentRef,
  memo,
  useEffect,
  useRef,
  type ComponentType,
  type ReactNode,
} from 'react';
import { StyleSheet, Text, View as RNView } from 'react-native';
import { PreviewErrorBoundary } from '../preview/PreviewErrorBoundary';
import { runActions, type ActionContext } from './actions';
import { closeUpdate } from '../jsonValue';
import { evalPropExpr, evalTemplate, type Scope } from './evaluate';
import { getMeta, getRegistry } from '../registry';
import {
  playground,
  useActiveScreen,
  useLoadRev,
  usePlaygroundState,
} from './store';
import { acceptsChildren } from './tree';
import {
  isActionsValue,
  isExprValue,
  type Action,
  type PlaygroundNode,
} from './types';

export type EditWrapperProps = {
  id: string;
  type: string;
  selected: boolean;
  /** A container with no children: the wrapper shows a drop placeholder. */
  empty: boolean;
  onPress: (id: string) => void;
  register?: (id: string, view: ComponentRef<typeof RNView> | null) => void;
  children: ReactNode;
};

export type PlaygroundRendererProps = {
  /** Edit mode: taps select the node (calling this) instead of firing handlers. */
  onNodePress?: (id: string) => void;
  selectedId?: string | null;
  /** Edit mode: receives each node's wrapper view (null on unmount), for drop-target measuring. */
  registerNode?: (id: string, view: ComponentRef<typeof RNView> | null) => void;
  /** Edit mode: replaces the default outline frame (e.g. to add a drag gesture). */
  EditWrapper?: ComponentType<EditWrapperProps>;
  /** Component registry; defaults to the one `Playbook` installed. */
  components?: Record<string, ComponentType<any>>;
};

type ItemScope = Pick<Scope, 'item' | 'index'>;

const actionContext = (scope: Scope): ActionContext => ({
  getState: playground.getState,
  setState: playground.setState,
  toast: playground.toast,
  navigate: playground.setActiveScreen,
  fetch: (...args) => fetch(...args),
  scope,
  onError: (message) => playground.toast(`Action failed: ${message}`),
});

const runHandler = (actions: Action[], scope: ItemScope, args: unknown[]) =>
  runActions(
    actions,
    actionContext({ ...scope, event: args.length === 1 ? args[0] : args })
  );

// ponytail: raw touch bubbling; stopPropagation makes the deepest node win.
const EditFrame = ({
  id,
  selected,
  onPress,
  register,
  children,
}: EditWrapperProps) => (
  <RNView
    ref={(view) => register?.(id, view)}
    collapsable={false}
    style={[styles.edit, selected && styles.selected]}
    onTouchEnd={(event) => {
      event.stopPropagation();
      onPress(id);
    }}
  >
    {children}
  </RNView>
);

type NodeViewProps = ItemScope &
  PlaygroundRendererProps & {
    node: PlaygroundNode;
  };

const stringifyValue = (value: unknown) => {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const NodeInstance = function PlaygroundNodeInstance({
  node,
  item,
  index,
  onNodePress,
  selectedId,
  registerNode,
  EditWrapper = EditFrame,
  components = getRegistry().components,
}: NodeViewProps) {
  const state = usePlaygroundState();
  const Component = components[node.type];
  const meta = getMeta(node.type);
  const editing = onNodePress !== undefined;
  const scope: Scope = { state, item, index };

  const props: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(node.props)) {
    if (isActionsValue(value)) {
      if (!editing)
        props[name] = (...args: unknown[]) =>
          runHandler(value.$actions, { item, index }, args);
    } else if (isExprValue(value)) {
      const result = evalPropExpr(value.$expr, scope);
      if ('value' in result) props[name] = result.value;
    } else if (typeof value === 'string' && value.includes('{{')) {
      // Literal strings with `{{ }}` resolve as templates; on error they stay literal.
      const result = evalTemplate(value, scope);
      props[name] = 'value' in result ? result.value : value;
    } else props[name] = value;
    // Text props and node slots can't render objects; show them as JSON. Slots also need Text.
    const propMeta = meta?.props.find((p) => p.name === name);
    if (propMeta?.control === 'text') {
      if (typeof props[name] === 'object' && props[name] !== null)
        props[name] = stringifyValue(props[name]);
      const resolved = props[name];
      if (
        propMeta.node &&
        (typeof resolved === 'number' ||
          (typeof resolved === 'string' && resolved))
      )
        props[name] = createElement(Text, null, String(resolved));
    }
  }

  // A close callback also hides the component, else a Modal would trap the canvas.
  const propNames = new Set(meta?.props.map((prop) => prop.name));
  for (const { name, control } of meta?.props ?? []) {
    const close =
      control === 'action' ? closeUpdate(name, propNames) : undefined;
    if (!close) continue;
    const original = props[name];
    props[name] = (...args: unknown[]) => {
      if (typeof original === 'function') original(...args);
      playground.updateProps(node.id, { [close[0]]: close[1] });
    };
  }

  let children: ReactNode[] | undefined;
  if (node.children.length && meta && acceptsChildren(meta)) {
    children = node.children.map((child) => (
      <NodeView
        key={child.id}
        node={child}
        item={item}
        index={index}
        onNodePress={onNodePress}
        selectedId={selectedId}
        registerNode={registerNode}
        EditWrapper={EditWrapper}
        components={components}
      />
    ));
  }

  const content = !Component ? (
    <Text>{`Unknown component ${node.type}`}</Text>
  ) : (
    <PreviewErrorBoundary resetKey={JSON.stringify(node.props)}>
      {createElement(Component, props, ...(children ?? []))}
    </PreviewErrorBoundary>
  );
  if (!editing) return content;
  return (
    <EditWrapper
      id={node.id}
      type={node.type}
      selected={selectedId === node.id}
      empty={
        !!meta &&
        acceptsChildren(meta) &&
        node.children.length === 0 &&
        !props.children
      }
      onPress={onNodePress}
      register={registerNode}
    >
      {content}
    </EditWrapper>
  );
};

/** Renders the node once, or once per item of `repeat` (`item` / `index` in scope). */
const NodeView = memo(function PlaygroundNodeView(props: NodeViewProps) {
  const { node, item, index, onNodePress } = props;
  const state = usePlaygroundState();
  if (node.repeat === undefined) return <NodeInstance {...props} />;
  const list = evalTemplate(node.repeat, { state, item, index });
  const array = 'value' in list && Array.isArray(list.value) ? list.value : [];
  // Edit mode keeps one instance so an empty or invalid repeat stays selectable.
  if (!array.length && onNodePress) return <NodeInstance {...props} />;
  return array.map((entry, i) => (
    <NodeInstance key={i} {...props} item={entry} index={i} />
  ));
});

/**
 * Runs the screen's onLoad actions in Play mode: when it becomes active, when
 * the document is (re)loaded, and when switching from Edit. The ref guards the
 * StrictMode double effect.
 */
const ScreenOnLoad = ({
  screenId,
  actions,
  playing,
}: {
  screenId: string;
  actions: Action[] | undefined;
  playing: boolean;
}) => {
  const rev = useLoadRev();
  const ran = useRef<string | null>(null);
  useEffect(() => {
    const token = playing ? `${screenId}:${rev}` : null;
    if (token === ran.current) return;
    ran.current = token;
    if (token && actions?.length) runActions(actions, actionContext({}));
  }, [screenId, rev, playing, actions]);
  return null;
};

/** Renders the active playground screen. */
export const PlaygroundRenderer = (props: PlaygroundRendererProps) => {
  const screen = useActiveScreen();
  return (
    <>
      <ScreenOnLoad
        screenId={screen.id}
        actions={screen.onLoad}
        playing={props.onNodePress === undefined}
      />
      {screen.root.map((node) => (
        <NodeView key={node.id} node={node} {...props} />
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  edit: { borderWidth: 1, borderColor: 'transparent' },
  selected: { borderColor: '#2f80ed' },
});
