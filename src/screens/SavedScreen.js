import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  getSavedMeals,
  toggleSavedMeal,
  clearSavedMeals,
} from '../storage/savedMeals';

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

  const handleRemove = async (meal) => {
    const result = await toggleSavedMeal(meal);
    setSavedMeals(result.items);
  };

  const handleClearAll = async () => {
    const emptyList = await clearSavedMeals();
    setSavedMeals(emptyList);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Saved Recipes</Text>
            <Text style={styles.subtitle}>{savedMeals.length} saved items</Text>
          </View>

          {savedMeals.length > 0 && (
            <TouchableOpacity
              style={styles.clearAllPill}
              onPress={handleClearAll}
              activeOpacity={0.8}
            >
              <Text style={styles.clearAllText}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={savedMeals}
        keyExtractor={(item) => String(item.idMeal)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyCircle}>
              <Ionicons name="bookmark-outline" size={26} color="#6b7280" />
            </View>
            <Text style={styles.empty}>No saved recipes yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardRow}>
            <TouchableOpacity
              style={styles.rowMain}
              activeOpacity={0.78}
              onPress={() => navigation.navigate('Detail', { meal: item })}
            >
              {item.strMealThumb ? (
                <Image
                  source={{ uri: item.strMealThumb }}
                  style={styles.thumb}
                  resizeMode="cover"
                />
              ) : null}
              <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
                {item.strMeal}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.removePill}
              onPress={() => handleRemove(item)}
              activeOpacity={0.8}
            >
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f5f7' },
  topSection: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    color: '#111827',
    letterSpacing: -0.4,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  clearAllPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 20,
  },
  clearAllText: {
    fontSize: 12,
    color: '#dc2626',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  listContent: { paddingHorizontal: 18, paddingTop: 4, paddingBottom: 24 },
  emptyBox: {
    backgroundColor: '#ffffff',
    padding: 28,
    borderRadius: 22,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f4f5f7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 10,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  rowMain: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: '#f3f4f6',
  },
  name: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  removePill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: '#f4f5f7',
    borderRadius: 16,
  },
  removeText: {
    fontSize: 12,
    color: '#374151',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});