import { translateText } from "../utils/translate";
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Category {
  id: number;
  category_name: string;
  category_icon?: string;
}

interface Props {
  categories: Category[];
  selectedCategory: number | null;
  onSelect: (id: number | null) => void;
  language: string;
  onLanguagePress: () => void;
}

const COLORS = {
  primary: '#1A1A2E',
  gold: '#B4A67C',
  textSecondary: '#4A4A4A',
  card: '#FFFFFF',
};

const categoryIconMap: { [key: string]: string } = {
  Restaurants: 'silverware-fork-knife',
  Pharmacy: 'pill',
  Electronics: 'laptop',
  Grocery: 'cart',
  Fashion: 'tshirt-crew',
  Fitness: 'dumbbell',
  Beauty: 'face-woman',
  default: 'store',
};

const CategorySection: React.FC<Props> = ({
  categories,
  selectedCategory,
  onSelect,
  language,
  onLanguagePress
}) => {
  const [translatedCategories, setTranslatedCategories] = useState<{ [key: number]: string }>({});

  useEffect(() => {

    const translateCategories = async () => {

      if (language === "en") {
        const original: any = {}
        categories.forEach(cat => {
          original[cat.id] = cat.category_name
        })
        setTranslatedCategories(original)
        return
      }

      const translated: any = {}

      for (const cat of categories) {
        translated[cat.id] = await translateText(cat.category_name, language)
      }

      setTranslatedCategories(translated)
    }

    translateCategories()

  }, [language, categories])

  return (
    <View style={styles.categorySection}>
      <View style={styles.sectionHeader}>

        <Text style={styles.sectionTitle}>
          Premium Categories
        </Text>

        <TouchableOpacity
          style={styles.languageButton}
          onPress={onLanguagePress}
        >

          <Icon name="translate" size={18} color={COLORS.primary} />

          <Text style={styles.languageText}>
            {language.toUpperCase()}
          </Text>

        </TouchableOpacity>

      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ALL BUTTON */}
        <TouchableOpacity
          style={styles.categoryCard}
          onPress={() => onSelect(null)}
        >
          <View
            style={[
              styles.iconContainer,
              selectedCategory === null && styles.activeIcon,
            ]}
          >
            <Icon
              name="apps"
              size={24}
              color={
                selectedCategory === null ? COLORS.card : COLORS.primary
              }
            />
          </View>
          <Text
            style={[
              styles.categoryText,
              selectedCategory === null && styles.activeText,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>

        {/* DYNAMIC CATEGORIES */}
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;

          return (
            <TouchableOpacity
              key={cat.id}
              style={styles.categoryCard}
              onPress={() => onSelect(cat.id)}
            >
              <View
                style={[
                  styles.iconContainer,
                  isActive && styles.activeIcon,
                ]}
              >
                <Icon
                  name={
                    categoryIconMap[cat.category_name] ||
                    categoryIconMap.default
                  }
                  size={24}
                  color={isActive ? COLORS.card : COLORS.primary}
                />
              </View>
              <Text
                style={[
                  styles.categoryText,
                  isActive && styles.activeText,
                ]}
              >
                {translatedCategories[cat.id] || cat.category_name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategorySection;

const styles = StyleSheet.create({
  categorySection: {
    marginTop: 25,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    elevation: 3
  },

  languageText: {
    marginLeft: 5,
    fontWeight: '600',
    fontSize: 12
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.primary,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 4,
  },
  activeIcon: {
    backgroundColor: COLORS.gold,
  },
  categoryText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  activeText: {
    color: COLORS.gold,
    fontWeight: '600',
  },
});