import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    View,
    Text,
    PermissionsAndroid,
    Platform,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    StatusBar,
    Modal,
    TouchableOpacity
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import HeroSection from '../components/HeroSection';
import CategorySection from '../components/CategorySection';
import ShopCard from '../components/ShopCard';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Dropdown } from 'react-native-element-dropdown';
import { translations } from "../utils/translations";

interface Shop {
    id: number;
    shop_name: string;
    address: string;
    image?: string;
    rating?: number;
}

interface Category {
    id: number;
    category_name: string;
}

type LanguageCode = "en" | "or" | "kn";

const HomeScreen: React.FC = () => {
    const [shops, setShops] = useState<Shop[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [searchText, setSearchText] = useState('');
    const [language, setLanguage] = useState<LanguageCode>("en");
    const [languageModal, setLanguageModal] = useState(false);

    const languages: { name: string; code: LanguageCode; flag: string }[] = [
        { name: "English", code: "en", flag: "🇬🇧" },
        { name: "Odia", code: "or", flag: "🇮🇳" },
        { name: "Kannada", code: "kn", flag: "🇮🇳" }
    ];

    const t = translations[language] || translations.en;


    useEffect(() => {
        console.log("HomeScreen Loaded");

        fetchCategories();

        const fallbackLat = 20.2961;
        const fallbackLng = 85.8245;

        setUserLocation({ lat: fallbackLat, lng: fallbackLng });
        fetchNearbyShops(fallbackLat, fallbackLng);

        requestLocationPermission();

    }, []);

    const requestLocationPermission = async () => {

        if (Platform.OS === 'android') {

            try {

                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                );

                if (granted === PermissionsAndroid.RESULTS.GRANTED) {

                    getCurrentLocation();

                } else {

                    console.log("Permission denied");

                    const fallbackLat = 20.2961;
                    const fallbackLng = 85.8245;

                    setUserLocation({
                        lat: fallbackLat,
                        lng: fallbackLng
                    });

                    fetchNearbyShops(fallbackLat, fallbackLng);

                }

            } catch (err) {
                console.log(err);
            }

        } else {

            getCurrentLocation();

        }

    };

    const getCurrentLocation = () => {

        Geolocation.getCurrentPosition(
            (position) => {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                console.log("GPS location:", lat, lng);

                setUserLocation({ lat, lng });
                fetchNearbyShops(lat, lng);

            },
            (error) => {

                console.log("GPS Failed:", error.message);

                const fallbackLat = 20.2961;
                const fallbackLng = 85.8245;

                setUserLocation({
                    lat: fallbackLat,
                    lng: fallbackLng
                });

                fetchNearbyShops(fallbackLat, fallbackLng);

            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 10000
            }
        );

    };

    const fetchNearbyShops = async (
        lat: number,
        lng: number,
        categoryId?: number
    ) => {
        try {
            setLoading(true);

            let url = `https://geinca.com/comingOffer/get_nearby_shops.php?latitude=${lat}&longitude=${lng}`;

            if (categoryId) {
                url += `&category_id=${categoryId}`;
            }

            const response = await axios.get(url);

            const shopsWithRating = (response.data?.data || []).map((shop: Shop) => ({
                ...shop,
                rating: 3 + Math.random() * 2,
            }));

            setShops(shopsWithRating);
        } catch (error) {
            console.log('Shop API Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(
                'https://geinca.com/comingOffer/get_categories.php',
                { timeout: 10000 }
            );


            const formattedCategories = (response.data?.data || []).map((cat: any) => ({
                id: Number(cat.id),
                category_name: cat.category_name,
            }));


            setCategories(formattedCategories);
        } catch (error) {
            console.log('Category API Error:', error);
        }
    };

    const filteredShops = shops.filter((shop) =>
        `${shop.shop_name} ${shop.address}`
            .toLowerCase()
            .includes(searchText.toLowerCase())
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />

            {loading && (
                <ActivityIndicator
                    size="large"
                    color="#B4A67C"
                    style={{ marginTop: 20 }}
                />
            )}

            <FlatList
                ListHeaderComponent={
                    <>
                        <HeroSection
                            onSearch={(text) => setSearchText(text)}
                            language={language}
                        />

                        <CategorySection
                            categories={categories}
                            selectedCategory={selectedCategory}
                            language={language}
                            onLanguagePress={() => setLanguageModal(true)}
                            onSelect={(id) => {
                                setSelectedCategory(id);

                                if (userLocation) {
                                    fetchNearbyShops(
                                        userLocation.lat,
                                        userLocation.lng,
                                        id || undefined
                                    );
                                }
                            }}
                        />
                    </>
                }

                data={filteredShops}
                keyExtractor={(item, index) =>
                    item?.id ? item.id.toString() : index.toString()
                }
                renderItem={({ item }) => (
                    <View style={{ marginVertical: 10 }}>
                        <ShopCard shop={item} language={language} />
                    </View>
                )}

                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Icon name="store-search-outline" size={70} color="#B4A67C" />

                            <Text style={styles.emptyTitle}>
                                {t.noShops}
                            </Text>

                            <Text style={styles.emptyText}>
                                {t.trySearch}
                            </Text>
                        </View>
                    ) : null
                }
            />
            <Modal
                visible={languageModal}
                transparent
                animationType="slide"
            >

                <View style={styles.modalOverlay}>

                    <View style={styles.bottomSheet}>

                        <Text style={styles.sheetTitle}>
                            {t.selectLanguage}
                        </Text>

                        {languages.map((item) => (

                            <TouchableOpacity
                                key={item.code}
                                style={styles.languageItem}
                                onPress={() => {
                                    setLanguage(item.code);
                                    setLanguageModal(false);
                                }}
                            >

                                <Text style={styles.flag}>{item.flag}</Text>

                                <Text style={styles.languageName}>
                                    {item.name}
                                </Text>

                            </TouchableOpacity>

                        ))}

                    </View>

                </View>

            </Modal>
        </View>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F6F2',
    },

    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
        paddingHorizontal: 30,
    },

    emptyTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginTop: 15,
        color: '#1A1A2E',
    },

    emptyText: {
        fontSize: 14,
        color: '#777',
        marginTop: 5,
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end'
    },

    bottomSheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20
    },

    sheetTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 15
    },

    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12
    },

    flag: {
        fontSize: 22,
        marginRight: 10
    },

    languageName: {
        fontSize: 16,
        fontWeight: '500'
    },
});