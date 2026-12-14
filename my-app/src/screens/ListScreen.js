import { useCallback, useEffect, useMemo, useState } from 'react';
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
  const [sortAsc, setSortAsc] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMeals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Sunucu yaniti hatali');
      }
      const data = await response.json();
      setMeals(data.meals || []);
    } catch (e) {
      setError('Bağlantı yok veya veriler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const visibleMeals = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = meals.filter((item) =>
      item.strMeal.toLowerCase().includes(query)
    );

    return [...filtered].sort((a, b) => {
      const cmp = a.strMeal.localeCompare(b.strMeal, 'en', { sensitivity: 'base' });
      return sortAsc ? cmp : -cmp;
    });
  }, [meals, search, sortAsc]);

  const handleResetFilters = () => {
    setSearch('');
    setSortAsc(true);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>{error}</Text>
        <TouchableOpacity style={styles.button} onPress={fetchMeals}>
          <Text style={styles.buttonText}>Tekrar dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasActiveFilter = search.trim().length > 0 || !sortAsc;

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Çin Mutfağı</Text>
        <View style={styles.topActions}>
          {hasActiveFilter && (
            <TouchableOpacity style={styles.resetButton} onPress={handleResetFilters}>
              <Text style={styles.resetButtonText}>Sıfırla</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortAsc((prev) => !prev)}
          >
            <Text style={styles.sortButtonText}>{sortAsc ? 'A → Z' : 'Z → A'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Tarif ara..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={() => setSearch('')}>
            <Text style={styles.clearText}>Temizle</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.countText}>{visibleMeals.length} tarif listeleniyor</Text>

      <FlatList
        data={visibleMeals}
        keyExtractor={(item) => String(item.idMeal)}
        ListEmptyComponent={<Text style={styles.emptyText}>Sonuç bulunamadı.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('Detail', { meal: item })}
          >
            <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {item.strMeal}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  resetButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
    marginRight: 8,
  },
  resetButtonText: { fontSize: 13 },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
  },
  sortButtonText: { fontSize: 13, fontWeight: '600' },
  infoText: { marginTop: 10, marginBottom: 12, fontSize: 15, textAlign: 'center' },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderRadius: 6 },
  buttonText: { fontWeight: '600' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: 6, padding: 10 },
  clearButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 6,
  },
  clearText: { fontSize: 13 },
  countText: { fontSize: 13, marginBottom: 8 },
  emptyText: { marginTop: 16, fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  thumb: { width: 56, height: 56, borderRadius: 6, marginRight: 12 },
  name: { flex: 1, fontSize: 15 },
});