import { Component, type ErrorInfo, type ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '../ui';

type Props = { children: ReactNode; resetKey: string };
type State = { error: Error | null };

/** Keeps one broken component from taking down the whole screen. */
export class PreviewErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidUpdate(previous: Props) {
    if (previous.resetKey !== this.props.resetKey && this.state.error)
      this.setState({ error: null });
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <View>
        <Text accessibilityRole="alert" color="destructive">
          {error.message}
        </Text>
      </View>
    );
  }
}
