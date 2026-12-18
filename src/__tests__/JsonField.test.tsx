import { describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { JsonField } from '../preview/JsonField';

const Host = () => {
  const [value, setValue] = useState<unknown>({ a: 1 });
  return <JsonField name="data" value={value} onChange={setValue} />;
};

describe('JsonField', () => {
  it('keeps the raw text while typing and reformats on blur', () => {
    render(<Host />);
    const input = screen.getByLabelText('data');
    fireEvent.changeText(input, '{"a":2}');
    expect(screen.getByLabelText('data').props.value).toBe('{"a":2}');
    fireEvent(input, 'blur');
    expect(screen.getByLabelText('data').props.value).toBe('{\n  "a": 2\n}');
  });
});
