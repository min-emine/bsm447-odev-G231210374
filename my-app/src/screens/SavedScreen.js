import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getSavedMeals } from '../storage/savedMeals';

export default function SavedScreen({ navigation }) {
  const [savedMeals, setSavedMeals] = useState([]);

  const loadSaved = useCallback(async () => {
    const items = await getSavedMeals();
    setSavedMeals(items);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [loadSaved])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kaydedilenler ({savedMeals.length})</Text>

      <FlatList
        data={savedMeals}
        keyExtractor={(item) => String(item.idMeal)}
        ListEmptyComponent={
          <Text style={styles.empty}>Henüz kaydedilen tarif yok.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('Detail', { meal: item })}
          >
            {item.strMealThumb ? (
              <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
            ) : null}
            <Text style={styles.name}>{item.strMeal}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  empty: { fontSize: 14, marginTop: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  thumb: { width: 56, height: 56, borderRadius: 6, marginRight: 12 },
  name: { flex: 1, fontSize: 15 },
});