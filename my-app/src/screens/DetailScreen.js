import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
        throw new Error('Detay alinamadi');
      }
      const data = await response.json();
      const item = data.meals && data.meals[0] ? data.meals[0] : meal;
      setDetail(item);
    } catch (e) {
      setError('Tarif detaylari yuklenemedi.');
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
        <ActivityIndicator size="large" />
        <Text style={styles.infoText}>Detay yukleniyor...</Text>
      </View>
    );
  }

  if (error || !detail) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>{error || 'Detay bulunamadi.'}</Text>
        <TouchableOpacity style={styles.button} onPress={fetchDetail}>
          <Text>Tekrar dene</Text>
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
      setLinkMessage('Video baglantisi acilamadi.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {imageUri && !imageError ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          onError={() => setImageError(true)}
        />
      ) : (
        <View style={styles.imageFallback}>
          <Text style={styles.fallbackText}>Görsel yüklenemedi.</Text>
        </View>
      )}

      <Text style={styles.title}>{detail.strMeal || meal.strMeal}</Text>
      <Text style={styles.meta}>
        Kategori: {detail.strCategory || '-'} | Bölge: {detail.strArea || '-'}
      </Text>

      <TouchableOpacity style={styles.saveButton} onPress={handleToggleSave}>
        <Text style={styles.saveButtonText}>
          {isSaved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Malzemeler ({ingredients.length})</Text>
      {ingredients.length > 0 ? (
        ingredients.map((line, index) => (
          <Text key={`${line}-${index}`} style={styles.ingredientItem}>
            {index + 1}. {line}
          </Text>
        ))
      ) : (
        <Text style={styles.ingredientItem}>Malzeme bilgisi bulunamadı.</Text>
      )}

      <Text style={styles.sectionTitle}>Hazırlanışı</Text>
      <Text style={styles.instructions}>{detail.strInstructions || '-'}</Text>

      {youtubeUrl ? (
        <TouchableOpacity style={styles.youtubeButton} onPress={handleOpenYoutube}>
          <Text style={styles.buttonText}>Videoyu aç</Text>
        </TouchableOpacity>
      ) : null}

      {linkMessage ? <Text style={styles.linkError}>{linkMessage}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 28 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  infoText: { marginTop: 10, marginBottom: 12, fontSize: 15 },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderRadius: 6 },
  image: { width: '100%', height: 210, borderRadius: 8, marginBottom: 12 },
  imageFallback: {
    width: '100%',
    height: 140,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  fallbackText: { fontSize: 14 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  meta: { fontSize: 14, marginBottom: 14 },
  saveButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 18,
  },
  saveButtonText: { fontWeight: '600', fontSize: 15 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginTop: 8, marginBottom: 8 },
  ingredientItem: { fontSize: 14, marginBottom: 4 },
  instructions: { fontSize: 14, lineHeight: 21, marginBottom: 16 },
  youtubeButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { fontWeight: '600' },
  linkError: { marginTop: 8, fontSize: 13 },
});