import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Platform,
    ScrollView,
    TouchableOpacity,
    Image,
    Animated,
    Dimensions,
    StatusBar,
    Linking,
    Alert
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { translations } from "../utils/translations";
import { translateText } from "../utils/translate";

const { width } = Dimensions.get('window');

type Offer = {
    id: number;
    title: string;
    description: string;
    discount: string;
    image: string;
    expiry_date: string;
    code?: string;
    type?: string;
    price?: number;        // original price
    final_price?: number;  // discounted price
};

type LanguageCode = "en" | "or" | "kn";

type RouteParams = {
    shopId: number;
    shopName: string;
    latitude?: number;
    longitude?: number;
    language: LanguageCode;
};


const OfferScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { shopId, shopName, latitude, longitude, language } =
        route.params as RouteParams;
    const [selectedOffer, setSelectedOffer] = useState<number | null>(null);
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(true);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const [translatedTitle, setTranslatedTitle] = useState<{ [key: number]: string }>({});
    const [translatedDesc, setTranslatedDesc] = useState<{ [key: number]: string }>({});

    const t = translations[language as keyof typeof translations];

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();

        fetch(`https://geinca.com/comingOffer/get_offers.php?shop_id=${shopId}`)
            .then(res => res.json())
            .then(data => {

                if (data.status) {
                    setOffers(data.offers);
                }

                setLoading(false);

            })
            .catch(err => {
                console.log(err);
                setLoading(false);
            });
    }, []);

    console.log("Offers Data:", offers);

    useEffect(() => {

        if (language === "en") return;

        const translateOffers = async () => {

            const titleMap: any = {};
            const descMap: any = {};

            for (const offer of offers) {

                titleMap[offer.id] = await translateText(offer.title, language);
                descMap[offer.id] = await translateText(offer.description, language);

            }

            setTranslatedTitle(titleMap);
            setTranslatedDesc(descMap);

        };

        translateOffers();

    }, [offers, language]);

    const openMapOptions = () => {

        if (!latitude || !longitude) {
            Alert.alert("Location not available");
            return;
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        Alert.alert(
            "Open Map",
            "Choose an option",
            [
                {
                    text: "📍 View Location",
                    onPress: () => Linking.openURL(`https://www.google.com/maps?q=${lat},${lng}`)
                },
                {
                    text: "🚗 Get Directions",
                    onPress: () => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`)
                },
                {
                    text: "📷 Street View",
                    onPress: () => Linking.openURL(`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`)
                },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    const getOfferTypeColor = (type?: string) => {
        switch (type || "regular") {
            case 'exclusive':
                return ['#B4A67C', '#9A8B66'];
            case 'premium':
                return ['#1A1A2E', '#16213E'];
            case 'new':
                return ['#0F3460', '#1A1A2E'];
            default:
                return ['#4A4A4A', '#2D2D2D'];
        }
    };

    const getOfferTypeIcon = (type?: string) => {
        switch (type || "regular") {
            case 'exclusive':
                return 'crown';
            case 'premium':
                return 'diamond';
            case 'new':
                return 'star';
            default:
                return 'tag';
        }
    };

    const handleCopyCode = (code: string) => {
        // Add copy to clipboard functionality here
        console.log('Copied:', code);
        // Show feedback
    };

    const renderOfferCard = (offer: Offer) => (
        <TouchableOpacity
            key={offer.id}
            activeOpacity={0.9}
            onPress={openMapOptions}
        >
            <Animated.View style={[
                styles.offerCard,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}>
                <Image source={{ uri: offer.image }} style={styles.offerImage} />

                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.imageOverlay}
                />

                <View style={styles.offerTypeBadge}>
                    <LinearGradient
                        colors={getOfferTypeColor(offer.type || "regular")}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.offerTypeGradient}
                    >
                        <Icon name={getOfferTypeIcon(offer.type || "regular")} size={12} color="#fff" />
                        <Text style={styles.offerTypeText}>
                            {(offer.type || "offer").toUpperCase()}
                        </Text>
                    </LinearGradient>
                </View>

                <View style={styles.discountBadge}>
                    {(() => {
                        const price = Number(offer.price || 0);
                        const discount = parseInt((offer.discount || "0").replace('%', ''));
                        const finalPrice = price - (price * discount / 100);

                        return (
                            <>
                                <Text style={styles.discountText}>{discount}% OFF</Text>

                                <View style={styles.priceRow}>
                                    <Text style={styles.originalPrice}>₹{price}</Text>
                                    <Text style={styles.finalPrice}>₹{Math.round(finalPrice)}</Text>
                                </View>
                            </>
                        );
                    })()}
                </View>

                <View style={styles.offerContent}>
                    <Text style={styles.offerTitle}>
                        {language === "en" ? offer.title : translatedTitle[offer.id] || offer.title}
                    </Text>
                    <Text style={styles.offerDescription}>
                        {language === "en"
                            ? offer.description
                            : translatedDesc[offer.id] || offer.description}
                    </Text>

                    <View style={styles.offerFooter}>
                        <View style={styles.validityContainer}>
                            <Icon name="clock-outline" size={14} color="#B4A67C" />
                            <Text style={styles.validityText}>
                                {t.validTill} {offer.expiry_date}
                            </Text>
                        </View>

                        {selectedOffer === offer.id && (
                            <Animated.View style={styles.codeContainer}>
                                <View style={styles.codeWrapper}>
                                    <Text style={styles.codeLabel}>{t.promoCode}</Text>
                                    <View style={styles.codeRow}>
                                        <Text style={styles.codeText}>{offer.code || "NO CODE"}</Text>
                                        <TouchableOpacity
                                            style={styles.copyButton}
                                            onPress={() => handleCopyCode(offer.code || "")}
                                        >
                                            <Icon name="content-copy" size={16} color="#B4A67C" />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <TouchableOpacity style={styles.useButton}>
                                    <LinearGradient
                                        colors={['#B4A67C', '#9A8B66']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.useGradient}
                                    >
                                        <Text style={styles.useButtonText}>{t.applyOffer}</Text>
                                        <Icon name="arrow-right" size={16} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </Animated.View>
                        )}
                    </View>

                    {selectedOffer !== offer.id && (
                        <TouchableOpacity style={styles.showCodeButton}>
                            <Text style={styles.showCodeText}>{t.tapToShowCode}</Text>
                            <Icon name="chevron-down" size={16} color="#B4A67C" />
                        </TouchableOpacity>
                    )}
                </View>
            </Animated.View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />

            {/* Header */}
            <LinearGradient
                colors={['#1A1A2E', '#16213E']}
                style={styles.header}
            >
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>

                <View style={styles.headerContent}>
                    <Text style={styles.headerShopName} numberOfLines={1}>
                        {shopName}
                    </Text>
                    <View style={styles.headerBadge}>
                        <Icon name="tag-multiple" size={14} color="#B4A67C" />
                        <Text style={styles.headerOfferCount}>
                            {offers.length} Exclusive Offers
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.favoriteButton}>
                    <Icon name="heart-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </LinearGradient>

            {/* Stats Bar */}
            <View style={styles.statsBar}>
                <View style={styles.statItem}>
                    <Icon name="sale" size={20} color="#B4A67C" />
                    <Text style={styles.statValue}>{offers.length}</Text>
                    <Text style={styles.statLabel}>{t.totalOffers}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Icon name="crown" size={20} color="#B4A67C" />
                    <Text style={styles.statValue}>
                        {offers.filter(o => o.type === 'exclusive').length}
                    </Text>
                    <Text style={styles.statLabel}>{t.exclusive}</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Icon name="clock-fast" size={20} color="#B4A67C" />
                    <Text style={styles.statValue}>7d</Text>
                    <Text style={styles.statLabel}>{t.avgValid}</Text>
                </View>
            </View>

            {/* Offers List */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.offersContainer}
            >
                <View style={styles.offersHeader}>
                    <Text style={styles.offersTitle}>{t.availableOffers}</Text>
                    <TouchableOpacity>
                        <Text style={styles.filterText}>{t.filter}</Text>
                    </TouchableOpacity>
                </View>

                {offers.map(renderOfferCard)}

                {/* Info Card */}
                <LinearGradient
                    colors={['rgba(180, 166, 124, 0.1)', 'rgba(180, 166, 124, 0.05)']}
                    style={styles.infoCard}
                >
                    <Icon name="information-outline" size={24} color="#B4A67C" />
                    <Text style={styles.infoText}>
                        Offers can be combined with other promotions. Terms and conditions apply.
                    </Text>
                </LinearGradient>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F6F2',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContent: {
        flex: 1,
        marginHorizontal: 15,
    },
    headerShopName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerOfferCount: {
        color: '#B4A67C',
        fontSize: 12,
        marginLeft: 4,
        fontWeight: '500',
    },
    favoriteButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: -20,
        borderRadius: 20,
        paddingVertical: 15,
        shadowColor: '#1A1A2E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1A1A2E',
        marginTop: 4,
    },
    statLabel: {
        fontSize: 11,
        color: '#4A4A4A',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: '#E0E0E0',
    },
    offersContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    offersHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    offersTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1A1A2E',
    },
    filterText: {
        color: '#B4A67C',
        fontSize: 14,
        fontWeight: '500',
    },
    offerCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#1A1A2E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    offerImage: {
        width: '100%',
        height: 140,
    },
    imageOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 140,
    },
    offerTypeBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        borderRadius: 12,
        overflow: 'hidden',
    },
    offerTypeGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    offerTypeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    discountBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.9)',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 8,
        alignItems: 'center',
        minWidth: 60
    },

    discountText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '700',
    },
    priceRow: {
        marginTop: 4,
        alignItems: 'center'
    },

    originalPrice: {
        fontSize: 11,
        color: '#bbb',
        textDecorationLine: 'line-through'
    },
    finalPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#fff'
    },
    offerContent: {
        padding: 15,
    },
    offerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A2E',
        marginBottom: 4,
    },
    offerDescription: {
        fontSize: 14,
        color: '#4A4A4A',
        marginBottom: 10,
    },
    offerFooter: {
        marginTop: 5,
    },
    validityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    validityText: {
        fontSize: 11,
        color: '#B4A67C',
        marginLeft: 4,
    },
    showCodeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        marginTop: 5,
    },
    showCodeText: {
        color: '#B4A67C',
        fontSize: 12,
        marginRight: 4,
    },
    codeContainer: {
        marginTop: 10,
        padding: 15,
        backgroundColor: '#F8F6F2',
        borderRadius: 16,
    },
    codeWrapper: {
        marginBottom: 10,
    },
    codeLabel: {
        fontSize: 11,
        color: '#4A4A4A',
        marginBottom: 4,
    },
    codeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    codeText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A2E',
        letterSpacing: 1,
    },
    copyButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: 'rgba(180, 166, 124, 0.1)',
    },
    useButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    useGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
    },
    useButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginRight: 8,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 16,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: 'rgba(180, 166, 124, 0.2)',
    },
    infoText: {
        flex: 1,
        marginLeft: 10,
        fontSize: 12,
        color: '#4A4A4A',
        lineHeight: 18,
    },
    bottomPadding: {
        height: 20,
    },
});

export default OfferScreen;