import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const API_URL = 'https://www.themealdb.com/api/json/v1/1/filter.php?a=Chinese';

export default function ListScreen({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMeals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Veri alinamadi');
      }
      const data = await response.json();
      setMeals(data.meals || []);
    } catch (e) {
      setError('Veriler yuklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const filteredMeals = meals.filter((item) =>
    item.strMeal.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Yukleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>{error}</Text>
        <TouchableOpacity style={styles.button} onPress={fetchMeals}>
          <Text>Tekrar dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Ara..."
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filteredMeals}
        keyExtractor={(item) => item.idMeal}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('Detail', { meal: item })}
          >
            <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
            <Text style={styles.name}>{item.strMeal}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  infoText: { marginTop: 10, marginBottom: 12, fontSize: 15 },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderRadius: 6 },
  input: { borderWidth: 1, borderRadius: 6, padding: 10, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  thumb: { width: 56, height: 56, borderRadius: 6, marginRight: 12 },
  name: { flex: 1, fontSize: 15 },
});