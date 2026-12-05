import { FlatList, StyleSheet, Text, View } from 'react-native';

export default function SavedScreen() {
  const savedItems = [];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kaydedilenler</Text>
      <FlatList
        data={savedItems}
        keyExtractor={(item) => String(item.idMeal)}
        ListEmptyComponent={<Text style={styles.empty}>Henüz kayıt yok.</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>{item.strMeal}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  empty: { fontSize: 14, marginTop: 20 },
  item: { paddingVertical: 10, borderBottomWidth: 1 },
});