import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TextInput
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { translations } from "../utils/translations";
import { ImageBackground } from 'react-native';

const COLORS = {
  primary: '#1A1A2E',
  secondary: '#16213E',
  gold: '#B4A67C',
  champagne: '#E6D5B8',
};

interface Props {
  onSearch: (text: string) => void;
  language: "en" | "or" | "kn";
}

const HeroSection: React.FC<Props> = ({ onSearch, language }) => {

  const [search, setSearch] = useState('');

  const t = translations[language] || translations.en;
  const navigation = useNavigation<any>();

  return (
    <ImageBackground
      source={require("../assets/1.png")}
      style={styles.hero}
      imageStyle={styles.heroImage}
      resizeMode="cover"
    >
      <View style={styles.heroOverlay}>

        <View style={styles.locationContainer}>
          <Icon name="map-marker" size={18} color={COLORS.gold} />
          <Text style={styles.locationText}>{t.discoverDeals}</Text>
        </View>

        <Text style={styles.heroTitle}>{t.luxuryOffers}</Text>
        <Text style={styles.heroTitle2}>{t.nearYou}</Text>

        <Text style={styles.heroSubtitle}>{t.exclusiveDeals}</Text>

        <View style={styles.searchPreview}>
          <Icon name="magnify" size={20} color={COLORS.gold} />

          <TextInput
            style={styles.searchInput}
            placeholder={t.searchPlaceholder}
            placeholderTextColor="#ddd"
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              onSearch(text);
            }}
          />
        </View>

      </View>
    </ImageBackground>
  );
};

export default HeroSection;

const styles = StyleSheet.create({
  hero: {
    minHeight: 260,
    paddingBottom: 30,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden"
  },
  heroImage: {
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroOverlay: {
    flex: 1,
    padding: 25,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    pointerEvents: "box-none"
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  locationText: {
    color: COLORS.champagne,
    marginLeft: 8,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    letterSpacing: 1,
  },
  heroTitle2: {
    fontSize: 42,
    fontWeight: '700',
    color: COLORS.gold,
    marginBottom: 10,
  },
  heroSubtitle: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.9,
    lineHeight: 20,
    letterSpacing: 0.3,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: '#fff',
    fontSize: 14,
  },
  searchPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(180, 166, 124, 0.3)',
  },
  searchPlaceholder: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 14,
    opacity: 0.8,
  },
});