import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { isMealSaved, toggleSavedMeal } from '../storage/savedMeals';

const LOOKUP_URL = 'https://www.themealdb.com/api/json/v1/1/lookup.php?i=';

function buildIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ingredient) {
      list.push(measure ? `${measure} - ${ingredient}` : ingredient);
    }
  }
  return list;
}

export default function DetailScreen({ route }) {
  const insets = useSafeAreaInsets();
  const { meal } = route.params;
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [linkMessage, setLinkMessage] = useState('');
  const [imageError, setImageError] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    setImageError(false);
    try {
      const response = await fetch(`${LOOKUP_URL}${meal.idMeal}`);
      if (!response.ok) {
        throw new Error('Failed to load recipe details');
      }
      const data = await response.json();
      const item = data.meals && data.meals[0] ? data.meals[0] : meal;
      setDetail(item);
    } catch (e) {
      setError('No connection or unable to load recipe details.');
    } finally {
      setLoading(false);
    }
  }, [meal]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const syncSavedState = useCallback(async () => {
    const saved = await isMealSaved(meal.idMeal);
    setIsSaved(saved);
  }, [meal.idMeal]);

  useFocusEffect(
    useCallback(() => {
      syncSavedState();
    }, [syncSavedState])
  );

  const handleToggleSave = async () => {
    const targetMeal = detail || meal;
    const result = await toggleSavedMeal(targetMeal);
    setIsSaved(result.saved);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#18181b" />
        <Text style={styles.infoText}>Loading...</Text>
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.center}>
        <View style={styles.errorCircle}>
          <Ionicons name="cloud-offline-outline" size={28} color="#991b1b" />
        </View>
        <Text style={styles.infoText}>{error || 'Recipe details not found.'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDetail} activeOpacity={0.85}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const ingredients = buildIngredients(detail);
  const youtubeUrl = detail.strYoutube?.trim();
  const imageUri = detail.strMealThumb || meal.strMealThumb;

  const handleOpenYoutube = async () => {
    if (!youtubeUrl) return;
    setLinkMessage('');
    try {
      await Linking.openURL(youtubeUrl);
    } catch (e) {
      setLinkMessage('Unable to open video link.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom, 20) + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroWrapper}>
        {imageUri && !imageError ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.heroImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.heroFallback}>
            <Text style={styles.fallbackText}>Image unavailable</Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.floatingSaveCircle,
            { top: Math.max(insets.top, 16) + 44 },
          ]}
          onPress={handleToggleSave}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isSaved ? '#dc2626' : '#111827'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.sheetCard}>
        <Text style={styles.title}>{detail.strMeal || meal.strMeal}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaBox}>
            <Ionicons name="grid-outline" size={16} color="#18181b" />
            <Text style={styles.metaLabel}>Category</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {detail.strCategory || '-'}
            </Text>
          </View>

          <View style={styles.metaBox}>
            <Ionicons name="earth-outline" size={16} color="#18181b" />
            <Text style={styles.metaLabel}>Area</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {detail.strArea || '-'}
            </Text>
          </View>

          <View style={styles.metaBox}>
            <Ionicons name="list-outline" size={16} color="#18181b" />
            <Text style={styles.metaLabel}>Items</Text>
            <Text style={styles.metaValue}>{ingredients.length}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.primaryActionBtn, isSaved && styles.savedActionBtn]}
          onPress={handleToggleSave}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={isSaved ? '#111827' : '#ffffff'}
            style={styles.btnIcon}
          />
          <Text style={[styles.primaryActionText, isSaved && styles.savedActionText]}>
            {isSaved ? 'Remove from Saved' : 'Save Recipe'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Ingredients ({ingredients.length})</Text>
        {ingredients.length > 0 ? (
          ingredients.map((line, index) => (
            <View key={`${line}-${index}`} style={styles.ingredientItemRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.ingredientText}>{line}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.ingredientText}>No ingredients listed.</Text>
        )}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.instructionsText}>{detail.strInstructions || '-'}</Text>

        {youtubeUrl ? (
          <TouchableOpacity
            style={styles.videoButton}
            onPress={handleOpenYoutube}
            activeOpacity={0.85}
          >
            <Ionicons
              name="play-circle-outline"
              size={20}
              color="#dc2626"
              style={styles.btnIcon}
            />
            <Text style={styles.videoButtonText}>Watch on YouTube</Text>
          </TouchableOpacity>
        ) : null}

        {linkMessage ? <Text style={styles.linkError}>{linkMessage}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f5f7' },
  content: { paddingBottom: 28 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f4f5f7',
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
  heroWrapper: { position: 'relative' },
  heroImage: {
    width: '100%',
    height: 290,
    backgroundColor: '#e5e7eb',
  },
  heroFallback: {
    width: '100%',
    height: 220,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  floatingSaveCircle: {
    position: 'absolute',
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 3,
  },
  sheetCard: {
    marginTop: -22,
    marginHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 23,
    color: '#111827',
    marginBottom: 14,
    letterSpacing: -0.3,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaBox: {
    flex: 1,
    backgroundColor: '#f8f9fb',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  metaValue: {
    fontSize: 13,
    color: '#111827',
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#18181b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  savedActionBtn: {
    backgroundColor: '#f4f5f7',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  btnIcon: { marginRight: 7 },
  primaryActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  savedActionText: { color: '#111827' },
  sectionCard: {
    marginTop: 12,
    marginHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 17,
    color: '#111827',
    marginBottom: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  ingredientItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  numBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f4f5f7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  numBadgeText: {
    fontSize: 12,
    color: '#18181b',
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  ingredientText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  instructionsText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  videoButton: {
    flexDirection: 'row',
    height: 46,
    borderRadius: 23,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  videoButtonText: {
    color: '#dc2626',
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  linkError: {
    marginTop: 8,
    fontSize: 13,
    color: '#dc2626',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});