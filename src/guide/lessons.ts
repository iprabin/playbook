import { getMeta } from '../registry';
import { createNode, newId } from '../playground/tree';
import type { Json, PlaygroundDoc, PlaygroundNode } from '../playground/types';
import {
  isSelected,
  nodeAt,
  reads,
  setsState,
  stateOf,
  type LessonView,
} from './predicates';
import type { RoleName, Roles } from './roles';

export type Step = {
  title: string;
  hint: string;
  done: (view: LessonView) => boolean;
};

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  needs: RoleName[];
  /** Starter canvas; node order is what the step predicates rely on. */
  start: (roles: Roles) => PlaygroundDoc;
  steps: (roles: Roles) => Step[];
};

const node = (type: string | undefined): PlaygroundNode => {
  const meta = getMeta(type ?? '');
  if (!meta) throw new Error(`Unknown component ${type}`);
  return createNode(meta);
};

const doc = (state: Record<string, Json>, root: PlaygroundNode[]) => {
  const id = newId('screen');
  return {
    screens: [{ id, name: 'Lesson', root }],
    activeScreenId: id,
    state,
  };
};

const playing = (view: LessonView) => view.mode === 'play';
const num = (view: LessonView, key: string) => Number(stateOf(view, key));
const list = (view: LessonView, key: string) => {
  const value = stateOf(view, key);
  return Array.isArray(value) ? value : [];
};

const bind =
  (path: string, prop = 'text', at = 0): Step['done'] =>
  (view) =>
    reads(nodeAt(view, at)?.props[prop], path);

export const LESSONS: Lesson[] = [
  {
    id: 'bind',
    title: 'Bind a prop',
    summary: 'Show a state value in a component.',
    needs: ['text'],
    start: (r) => doc({ name: 'Ada' }, [node(r.text?.type)]),
    steps: (r) => {
      const prop = r.text?.prop ?? '';
      const bound = bind('state.name', prop);
      return [
        {
          title: 'Select the component',
          hint: 'In Edit mode, tap it on the canvas to open its props sheet.',
          done: (v) => isSelected(v, 0) || bound(v),
        },
        {
          title: `Bind ${prop} to state.name`,
          hint: `In the props sheet tap "Bind ${prop}" and type {{ state.name }}.`,
          done: bound,
        },
        {
          title: 'Change the name',
          hint: 'Tap "State" in the toolbar and edit the value of name.',
          done: (v) => stateOf(v, 'name') !== 'Ada',
        },
      ];
    },
  },
  {
    id: 'callback',
    title: 'Wire a callback',
    summary: 'Count taps with onPress and setState.',
    needs: ['press', 'text'],
    start: (r) => doc({ count: 0 }, [node(r.press), node(r.text?.type)]),
    steps: (r) => {
      const prop = r.text?.prop ?? '';
      const tapped = (v: LessonView) => num(v, 'count') > 0;
      const bound = bind('state.count', prop, 1);
      return [
        {
          title: 'Add a setState to onPress',
          hint: 'Select the first component, tap "+ setState" under onPress, set key count and value {{ state.count + 1 }}.',
          done: (v) =>
            setsState(nodeAt(v, 0), 'onPress', 'count', 'count') || tapped(v),
        },
        {
          title: `Show the count in ${prop}`,
          hint: `Select the second component, tap "Bind ${prop}" and type {{ state.count }}.`,
          done: bound,
        },
        {
          title: 'Switch to Play',
          hint: 'Tap "Play" in the toolbar; callbacks only run there.',
          done: (v) => playing(v) || tapped(v),
        },
        {
          title: 'Tap the pressable',
          hint: 'Tap the first component and watch the count change.',
          done: tapped,
        },
      ];
    },
  },
  {
    id: 'field',
    title: 'Mirror a text field',
    summary: 'Echo what you type with onChangeText.',
    needs: ['input', 'text'],
    start: (r) => doc({ name: '' }, [node(r.input), node(r.text?.type)]),
    steps: (r) => {
      const prop = r.text?.prop ?? '';
      const typed = (v: LessonView) => stateOf(v, 'name') !== '';
      const bound = bind('state.name', prop, 1);
      return [
        {
          title: 'Add a setState to onChangeText',
          hint: 'Select the first component, tap "+ setState" under onChangeText, set key name and value {{ event }}.',
          done: (v) =>
            setsState(nodeAt(v, 0), 'onChangeText', 'name', 'event') ||
            typed(v),
        },
        {
          title: `Show the name in ${prop}`,
          hint: `Select the second component, tap "Bind ${prop}" and type {{ state.name }}.`,
          done: bound,
        },
        {
          title: 'Switch to Play',
          hint: 'Tap "Play" in the toolbar.',
          done: (v) => playing(v) || typed(v),
        },
        {
          title: 'Type in the field',
          hint: 'The text should follow what you type.',
          done: typed,
        },
      ];
    },
  },
  {
    id: 'repeat',
    title: 'Repeat a list',
    summary: 'Render one component per item.',
    needs: ['text'],
    start: (r) => doc({ todos: ['Milk', 'Eggs'] }, [node(r.text?.type)]),
    steps: (r) => {
      const prop = r.text?.prop ?? '';
      const grown = (v: LessonView) => list(v, 'todos').length > 2;
      const bound = bind('item', prop);
      return [
        {
          title: 'Set Repeat to the todos',
          hint: 'Select the component and type {{ state.todos }} in the "Repeat" field.',
          done: (v) => reads(nodeAt(v, 0)?.repeat, 'state.todos') || grown(v),
        },
        {
          title: `Bind ${prop} to item`,
          hint: `Tap "Bind ${prop}" and type {{ item }}.`,
          done: bound,
        },
        {
          title: 'Add a todo',
          hint: 'Tap "State" in the toolbar and add a third string to todos.',
          done: grown,
        },
      ];
    },
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
