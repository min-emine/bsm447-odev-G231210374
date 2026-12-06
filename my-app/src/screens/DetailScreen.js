import { Image, StyleSheet, Text, View } from 'react-native';

export default function DetailScreen({ route }) {
  const { meal } = route.params;

  return (
    <View style={styles.container}>
      <Image source={{ uri: meal.strMealThumb }} style={styles.image} />
      <Text style={styles.title}>{meal.strMeal}</Text>
      <Text style={styles.info}>Detay bilgileri bir sonraki asamada eklenecek.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  image: { width: '100%', height: 200, borderRadius: 8, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  info: { fontSize: 14 },
});