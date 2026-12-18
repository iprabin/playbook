import {
  FlatList,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export type ListProps = {
  data: string[];
  contentContainerStyle?: StyleProp<ViewStyle>;
};

/**
 * Scrollable list of text rows.
 * @group Layout
 */
export function List({ data, contentContainerStyle }: ListProps) {
  return (
    <FlatList
      data={data}
      keyExtractor={(item, index) => `${index}-${item}`}
      contentContainerStyle={contentContainerStyle}
      renderItem={({ item }) => <Text style={styles.row}>{item}</Text>}
    />
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 10, fontSize: 16 },
});
