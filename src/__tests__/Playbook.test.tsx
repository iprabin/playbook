import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { Playbook } from '../Playbook';
import { components, meta, overrides } from './fixtures';

const open = (name: string) => {
  render(
    <Playbook components={components} meta={meta} overrides={overrides} />
  );
  fireEvent.press(screen.getByRole('button', { name }));
};
const stage = () => within(screen.getByTestId('preview-stage'));
const log = () => within(screen.getByTestId('action-log'));
const editJson = (name: string, text: string) => {
  if (!screen.queryByLabelText(name))
    fireEvent.press(screen.getByText(/^Inherited \(/));
  fireEvent.changeText(screen.getByLabelText(name), text);
};

describe('Playbook components tab', () => {
  it('lists components grouped, and filters by group chip and search', () => {
    render(<Playbook components={components} meta={meta} />);
    // Once as a filter chip, once as the section header.
    expect(screen.getAllByText('Display')).toHaveLength(2);
    expect(screen.getAllByText('Inputs')).toHaveLength(2);
    fireEvent.press(screen.getByRole('button', { name: 'Inputs' }));
    expect(screen.queryByRole('button', { name: 'Badge' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Button' })).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Search components'), 'swi');
    expect(screen.queryByRole('button', { name: 'Button' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Switch' })).toBeTruthy();
  });

  it('skips meta entries that have no component', () => {
    render(<Playbook components={{ Badge: components.Badge! }} meta={meta} />);
    expect(screen.getByRole('button', { name: 'Badge' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Button' })).toBeNull();
  });

  it('re-renders the component when a select control changes', () => {
    open('Button');
    const padding = () =>
      StyleSheet.flatten(stage().getByLabelText('Sample').props.style).padding;
    expect(padding()).toBe(4);
    fireEvent.press(screen.getByText('secondary'));
    expect(padding()).toBe(8);
  });

  it('shows descriptions under the title and its controls', () => {
    open('Badge');
    expect(
      screen.getByText('A compact, non-interactive status label.')
    ).toBeTruthy();
    expect(screen.getByText('Short status content.')).toBeTruthy();
  });

  it('applies an edited json control, and survives invalid json', () => {
    open('Badge');
    editJson('style', '{"opacity":0.25}');
    expect(
      StyleSheet.flatten(stage().getByLabelText('Sample').props.style)
    ).toMatchObject({ opacity: 0.25 });

    editJson('style', '{"opacity":');
    expect(screen.getByText(/^Invalid JSON/)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(stage().getByLabelText('Sample')).toBeTruthy();
  });

  it('logs a pressed action and clears it on Reset', () => {
    open('Button');
    expect(log().queryByText(/onPress/)).toBeNull();
    fireEvent.press(stage().getByText('Sample'));
    expect(log().getByText(/^onPress$/)).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Reset' }));
    expect(log().queryByText(/onPress/)).toBeNull();
  });

  it('updates a controlled Switch and its value control when pressed', () => {
    open('Switch');
    const checked = () =>
      stage().getByRole('switch').props.accessibilityState?.checked ??
      stage().getByRole('switch').props.value;
    expect(checked()).toBeFalsy();
    fireEvent(stage().getByRole('switch'), 'valueChange', true);
    expect(checked()).toBe(true);
    expect(log().getByText(/^onValueChange$/)).toBeTruthy();
    expect(screen.getByLabelText('value').props.value).toBe(true);
  });

  it('collapses repeats and hides onLayout unless all events are shown', () => {
    open('Badge');
    const layout = {
      nativeEvent: { layout: { x: 0, y: 0, width: 1, height: 1 } },
    };
    fireEvent(stage().getByLabelText('Sample'), 'layout', layout);
    expect(log().queryByText(/onLayout/)).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Show all events' }));
    fireEvent(stage().getByLabelText('Sample'), 'layout', layout);
    fireEvent(stage().getByLabelText('Sample'), 'layout', layout);
    expect(log().getByText(/^onLayout ×\d+$/)).toBeTruthy();
  });

  it('bounds the stage for scrollable components and applies overrides', () => {
    open('List');
    expect(
      StyleSheet.flatten(screen.getByTestId('preview-stage').props.style)
    ).toMatchObject({ height: 420, overflow: 'hidden' });
    // JSON override seeds the control; the render function stays a fixed prop.
    expect(stage().getByText('one')).toBeTruthy();
    expect(screen.getByText('set by overrides')).toBeTruthy();
  });

  describe('errors', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('contains a throwing component and keeps the list usable', () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      const Broken = () => {
        throw new Error('boom');
      };
      render(<Playbook components={{ Badge: Broken }} meta={meta} />);
      fireEvent.press(screen.getByRole('button', { name: 'Badge' }));
      expect(screen.getByRole('alert')).toHaveTextContent('boom');
      fireEvent.press(screen.getByRole('button', { name: 'Back' }));
      expect(screen.getByRole('button', { name: 'Badge' })).toBeTruthy();
    });
  });
});

describe('Playbook shell', () => {
  it('calls onClose from Done and opens the playground tab', () => {
    const onClose = jest.fn();
    render(<Playbook components={components} meta={meta} onClose={onClose} />);
    fireEvent.press(screen.getByRole('button', { name: 'Close playbook' }));
    expect(onClose).toHaveBeenCalled();
    fireEvent.press(screen.getByRole('button', { name: 'Playground' }));
    expect(screen.getByLabelText('Mode')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Back to Components' }));
    expect(screen.getByLabelText('Search components')).toBeTruthy();
  });

  it('switches to the playground from the header segmented control', () => {
    render(<Playbook components={components} meta={meta} />);
    fireEvent.press(screen.getByRole('button', { name: 'Playground' }));
    expect(screen.getByLabelText('Mode')).toBeTruthy();
  });

  it('shows an empty state when search has no matches', () => {
    render(<Playbook components={components} meta={meta} />);
    fireEvent.changeText(screen.getByLabelText('Search components'), 'zzz');
    expect(screen.getByText('No Results')).toBeTruthy();
    expect(screen.getByText('No components match "zzz"')).toBeTruthy();
  });
});

describe('Playbook guide tab', () => {
  it('shows the three guide sections', () => {
    render(<Playbook components={components} meta={meta} />);
    fireEvent.press(screen.getByRole('button', { name: 'Guide' }));
    for (const title of ['Lessons', 'Binding', 'Callbacks', 'Render methods'])
      expect(screen.getByText(title)).toBeTruthy();
  });
});
