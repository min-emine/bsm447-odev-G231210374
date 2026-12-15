import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const LIST_URL = 'https://www.themealdb.com/api/json/v1/1/filter.php?a=Chinese';
const LOOKUP_URL = 'https://www.themealdb.com/api/json/v1/1/lookup.php?i=';

export default function ListScreen({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [categoriesById, setCategoriesById] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hydrateCategories = useCallback(async (items) => {
    const map = {};
    const queue = [...items];
    const concurrency = 4;

    async function worker() {
      while (queue.length > 0) {
        const current = queue.shift();
        if (!current?.idMeal) continue;
        try {
          const res = await fetch(`${LOOKUP_URL}${current.idMeal}`);
          if (res.ok) {
            const json = await res.json();
            const cat = json?.meals?.[0]?.strCategory?.trim();
            if (cat) {
              map[String(current.idMeal)] = cat;
              setCategoriesById((prev) => ({
                ...prev,
                [String(current.idMeal)]: cat,
              }));
            }
          }
        } catch (_) {
          // Kategori zenginleştirme opsiyoneldir; ana listeyi etkilemez
        }
      }
    }

    await Promise.all(
      Array.from({ length: Math.min(concurrency, items.length) }, () => worker())
    );
    return map;
  }, []);

  const fetchMeals = useCallback(async () => {
    setLoading(true);
    setError('');
    setSelectedCategory('All');
    try {
      const response = await fetch(LIST_URL);
      if (!response.ok) {
        throw new Error('Failed to fetch meals');
      }
      const data = await response.json();
      const list = data.meals || [];
      setMeals(list);
      setLoading(false);
      hydrateCategories(list);
    } catch (e) {
      setError('No connection or unable to load recipes.');
      setLoading(false);
    }
  }, [hydrateCategories]);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const categoryChips = useMemo(() => {
    const unique = Array.from(
      new Set(Object.values(categoriesById).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    return ['All', ...unique];
  }, [categoriesById]);

  const visibleMeals = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = meals.filter((item) => {
      const matchesQuery = item.strMeal.toLowerCase().includes(query);
      const itemCat = categoriesById[String(item.idMeal)];
      const matchesCat =
        selectedCategory === 'All' || itemCat === selectedCategory;
      return matchesQuery && matchesCat;
    });

    return [...filtered].sort((a, b) => {
      const cmp = a.strMeal.localeCompare(b.strMeal, 'en', { sensitivity: 'base' });
      return sortAsc ? cmp : -cmp;
    });
  }, [meals, categoriesById, selectedCategory, search, sortAsc]);

  const handleResetFilters = () => {
    setSearch('');
    setSortAsc(true);
    setSelectedCategory('All');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <ActivityIndicator size="large" color="#18181b" />
        <Text style={styles.infoText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <View style={styles.errorCircle}>
          <Ionicons name="cloud-offline-outline" size={28} color="#991b1b" />
        </View>
        <Text style={styles.infoText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMeals} activeOpacity={0.85}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const hasActiveFilter =
    search.trim().length > 0 || !sortAsc || selectedCategory !== 'All';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topSection}>
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.leftCircleBtn}
            onPress={hasActiveFilter ? handleResetFilters : fetchMeals}
            activeOpacity={0.8}
          >
            <Ionicons
              name={hasActiveFilter ? 'refresh' : 'chevron-back'}
              size={20}
              color="#111827"
            />
          </TouchableOpacity>

          <View style={styles.centerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Chinese Cuisine
            </Text>
            <Text style={styles.countText}>{visibleMeals.length} recipes</Text>
          </View>

          <TouchableOpacity
            style={styles.sortPill}
            onPress={() => setSortAsc((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text style={styles.sortPillText}>{sortAsc ? 'A–Z' : 'Z–A'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={19} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.input}
            placeholder="Search here"
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearch('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {categoryChips.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={visibleMeals}
        keyExtractor={(item) => String(item.idMeal)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={28} color="#9ca3af" />
            <Text style={styles.emptyText}>No matching recipes found.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const itemCategory = categoriesById[String(item.idMeal)] || 'Chinese';
          return (
            <TouchableOpacity
              style={styles.cardRow}
              activeOpacity={0.78}
              onPress={() => navigation.navigate('Detail', { meal: item })}
            >
              <Image
                source={{ uri: item.strMealThumb }}
                style={styles.thumb}
                resizeMode="cover"
              />
              <View style={styles.rowBody}>
                <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
                  {item.strMeal}
                </Text>
                <Text style={styles.subText}>{itemCategory}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6f7' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f5f6f7',
  },
  errorCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: {
    marginTop: 12,
    marginBottom: 16,
    fontSize: 15,
    color: '#374151',
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  retryButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    backgroundColor: '#18181b',
    borderRadius: 16,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  topSection: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  leftCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  centerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 22,
    color: '#111827',
    letterSpacing: -0.4,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  countText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  sortPill: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sortPillText: {
    fontSize: 12,
    color: '#18181b',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 22,
    paddingHorizontal: 16,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  searchIcon: { marginRight: 8 },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 0,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  chipsRow: {
    paddingTop: 12,
    paddingBottom: 4,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  chipActive: {
    backgroundColor: '#1f2421',
  },
  chipText: {
    fontSize: 13,
    color: '#374151',
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  listContent: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 24 },
  emptyBox: {
    backgroundColor: '#ffffff',
    padding: 28,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 12,
    marginBottom: 12,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: '#f3f4f6',
  },
  rowBody: { flex: 1, marginRight: 8 },
  name: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  subText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});