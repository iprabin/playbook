import { beforeEach, describe, expect, it } from '@jest/globals';
import { installRegistry, meta } from '../../__tests__/fixtures';
import { getRegistry } from '../../registry';
import { playground } from '../../playground/store';
import { LESSONS, type Lesson } from '../lessons';
import { missingReason, pickRoles } from '../roles';
import type { LessonView } from '../predicates';
import type { PlaygroundNode } from '../../playground/types';

beforeEach(() => installRegistry());

const roles = () => pickRoles(getRegistry().items);
const lesson = (id: string) => LESSONS.find((l) => l.id === id) as Lesson;
const viewOf = (l: Lesson): LessonView => ({
  doc: l.start(roles()),
  selectedId: null,
  mode: 'edit',
});
const roots = (v: LessonView) => v.doc.screens[0]?.root as PlaygroundNode[];
const withProps = (
  v: LessonView,
  i: number,
  props: PlaygroundNode['props']
): LessonView => ({
  ...v,
  doc: {
    ...v.doc,
    screens: [
      {
        ...(v.doc.screens[0] as NonNullable<(typeof v.doc.screens)[0]>),
        root: roots(v).map((n, j) =>
          j === i ? { ...n, props: { ...n.props, ...props } } : n
        ),
      },
    ],
  },
});
const doneFlags = (l: Lesson, v: LessonView) =>
  l.steps(roles()).map((s) => s.done(v));

describe('pickRoles', () => {
  it('picks by capability', () => {
    expect(roles().press).toBe('Button');
    expect(roles().input).toBeUndefined();
    expect(roles().text).toEqual({ type: 'Badge', prop: 'label' });
    expect(missingReason(roles(), ['input', 'text'])).toBe(
      'Needs a component with onChangeText'
    );
    expect(missingReason(roles(), ['press', 'text'])).toBeNull();
    expect(meta.length).toBeGreaterThan(0);
  });
});

describe('lesson steps', () => {
  it('bind: ticks as the user binds and edits state', () => {
    const l = lesson('bind');
    const prop = roles().text?.prop as string;
    let v = viewOf(l);
    expect(doneFlags(l, v)).toEqual([false, false, false]);
    v = withProps(v, 0, { [prop]: { $expr: 'state.name' } });
    expect(doneFlags(l, v)).toEqual([true, true, false]);
    v = { ...v, doc: { ...v.doc, state: { name: 'Bob' } } };
    expect(doneFlags(l, v)).toEqual([true, true, true]);
  });

  it('bind: a plain string without a template does not count', () => {
    const l = lesson('bind');
    const prop = roles().text?.prop as string;
    const v = withProps(viewOf(l), 0, { [prop]: 'state.name' });
    expect(doneFlags(l, v)[1]).toBe(false);
  });

  it('callback: setState on count, then play and tap', () => {
    const l = lesson('callback');
    let v = viewOf(l);
    v = withProps(v, 0, {
      onPress: { $actions: [{ type: 'setState', key: 'count', value: '' }] },
    });
    expect(doneFlags(l, v)[0]).toBe(false);
    v = withProps(v, 0, {
      onPress: {
        $actions: [
          { type: 'setState', key: 'count', value: '{{ state.count + 1 }}' },
        ],
      },
    });
    expect(doneFlags(l, v)).toEqual([true, false, false, false]);
    v = { ...v, mode: 'play' };
    expect(doneFlags(l, v)[2]).toBe(true);
    v = { ...v, doc: { ...v.doc, state: { count: 1 } } };
    expect(doneFlags(l, v)[3]).toBe(true);
  });

  it('repeat: grows past two items', () => {
    const l = lesson('repeat');
    const v = viewOf(l);
    expect(doneFlags(l, v)[2]).toBe(false);
    expect(
      doneFlags(l, {
        ...v,
        doc: { ...v.doc, state: { todos: ['a', 'b', 'c'] } },
      })[2]
    ).toBe(true);
  });
});

describe('store lesson state', () => {
  it('load with a lesson id keeps it; a plain load or reset clears it', () => {
    const l = lesson('bind');
    playground.load(l.start(roles()), l.id);
    expect(playground.getSnapshot().lessonId).toBe('bind');
    playground.setMode('play');
    playground.load(l.start(roles()));
    expect(playground.getSnapshot().lessonId).toBeNull();
    expect(playground.getSnapshot().mode).toBe('edit');
  });
});
