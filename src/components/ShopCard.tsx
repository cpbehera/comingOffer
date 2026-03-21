import React, { useState, useEffect } from 'react';
import { Share } from 'react-native';
import { Modal, TextInput } from 'react-native';
import { translateText } from "../utils/translate";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import DeviceInfo from "react-native-device-info";

interface Shop {
  id: number;
  shop_name: string;
  address: string;
  image?: string;
  rating?: number;
  latitude?: number;
  longitude?: number;
  opening_time?: string;
  close_time?: string;
  shop_phone?: string;
}

interface Props {
  shop: Shop;
  language: string;
}

const COLORS = {
  primary: '#1A1A2E',
  secondary: '#16213E',
  gold: '#B4A67C',
  card: '#FFFFFF',
  textPrimary: '#1A1A2E',
  textSecondary: '#4A4A4A',
};

const ShopCard: React.FC<Props> = ({ shop, language }) => {
  const navigation = useNavigation<any>();
  const [userRating, setUserRating] = useState(0);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [translatedName, setTranslatedName] = useState(shop.shop_name);
  const [saved, setSaved] = useState(false);

  useEffect(() => {

    if (language !== "en") {
      translateText(shop.shop_name, language).then(setTranslatedName);
    } else {
      setTranslatedName(shop.shop_name);
    }

  }, [language]);

  useEffect(() => {
    checkSaved();
  }, []);

  const checkSaved = async () => {
    try {

      const deviceId = await DeviceInfo.getUniqueId();

      const res = await fetch(
        `https://geinca.com/comingOffer/check_saved.php?device_id=${deviceId}&shop_id=${shop.id}`
      );

      const text = await res.text();
      console.log("API RAW:", text);

      const data = JSON.parse(text);

      if (data.saved) {
        setSaved(true);
      }

    } catch (error) {
      console.log(error);
    }
  };



  const renderStars = (rating: number = 0) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating - fullStars >= 0.5;

    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Icon key={`full-${i}`} name="star" size={14} color={COLORS.gold} />
      );
    }

    if (halfStar) {
      stars.push(
        <Icon key="half" name="star-half-full" size={14} color={COLORS.gold} />
      );
    }

    const remaining = 5 - stars.length;

    for (let i = 0; i < remaining; i++) {
      stars.push(
        <Icon
          key={`empty-${i}`}
          name="star-outline"
          size={14}
          color={COLORS.gold}
        />
      );
    }

    return stars;
  };

  const shareShop = async () => {
    try {
      await Share.share({
        message: `Check out ${shop.shop_name} on ComingOffer App!`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const toggleSave = async () => {

    try {

      const deviceId = await DeviceInfo.getUniqueId();

      const res = await fetch("https://geinca.com/comingOffer/save_shop.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          device_id: deviceId,
          shop_id: shop.id
        })
      });

      const data = await res.json();

      if (data.status) {
        setSaved(!saved);
      }

    } catch (error) {
      console.log(error);
    }

  };

  const handleRating = (rating: number) => {
    setUserRating(rating);

    // later send to backend
    console.log("User rating:", rating);
  };

  const formatTime = (time?: string) => {
    if (!time) return "N/A";
    const [h, m] = time.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formatted = hour % 12 || 12;
    return `${formatted}:${m} ${ampm}`;
  };

  return (
    <TouchableOpacity activeOpacity={0.9}>
      <View style={styles.shopCard}>
        <Image
          source={{
            uri: shop.image || "https://via.placeholder.com/300"
          }}
          style={styles.shopImage}
          resizeMode="cover"
        />

        <TouchableOpacity style={styles.saveButton} onPress={toggleSave}>
          <Icon
            name={saved ? "heart" : "heart-outline"}
            size={22}
            color={saved ? "#ff3b3b" : "#fff"}
          />
        </TouchableOpacity>

        <View style={styles.shopInfoContainer}>
          <View style={styles.shopHeaderRow}>
            <Text style={styles.shopName}>{translatedName}</Text>
            <View style={styles.premiumBadge}>
              <Icon name="crown" size={12} color={COLORS.gold} />
              <Text style={styles.premiumText}>PREMIUM</Text>
            </View>
          </View>

          <View style={styles.ratingRow}>
            {renderStars(shop.rating || 0)}
            <Text style={styles.ratingNumber}>
              {shop.rating?.toFixed(1)}
            </Text>
          </View>

          <View style={styles.addressRow}>
            <Icon name="map-marker-outline" size={14} color={COLORS.gold} />

            <Text style={styles.shopAddress} numberOfLines={1}>
              {shop.address}
            </Text>

            {/* ⏰ Timing */}
            <View style={styles.timeWrapper}>
              <Icon name="clock-outline" size={12} color={COLORS.gold} />
              <Text style={styles.timeText}>
                {formatTime(shop.opening_time)} - {formatTime(shop.close_time)}
              </Text>
            </View>
          </View>

          {/* Phone Row */}
          <View style={styles.infoRow}>
            <Icon name="phone-outline" size={14} color={COLORS.gold} />
            <Text style={styles.infoText}>
              {shop.shop_phone || "Not available"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.offerButton}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('Offers', {
                shopId: shop.id,
                shopName: shop.shop_name,
                latitude: shop.latitude || null,
                longitude: shop.longitude || null,
                language: language
              })
            }
          >

            <View style={styles.actionRow}>

              <TouchableOpacity style={styles.actionButton} onPress={shareShop}>
                <Icon name="share-variant" size={18} color={COLORS.primary} />
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setReviewVisible(true)}
              >
                <Icon name="comment-outline" size={18} color={COLORS.primary} />
                <Text style={styles.actionText}>Review</Text>
              </TouchableOpacity>

            </View>
            <LinearGradient
              colors={[COLORS.primary, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.offerGradient}
            >
              <Text style={styles.offerButtonText}>
                View Exclusive Offers
              </Text>
              <Icon name="arrow-right" size={16} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
      <Modal
        visible={reviewVisible}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>

            <Text style={styles.modalTitle}>
              Rate {shop.shop_name}
            </Text>

            {/* Rating Stars */}
            <View style={styles.modalStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <Icon
                    name={star <= rating ? "star" : "star-outline"}
                    size={30}
                    color={COLORS.gold}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Comment Input */}
            <TextInput
              placeholder="Write your review..."
              style={styles.commentInput}
              multiline
              value={comment}
              onChangeText={setComment}
            />

            {/* Buttons */}
            <View style={styles.modalButtons}>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setReviewVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={() => {

                  fetch("https://geinca.com/comingOffer/submit_review.php", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      shop_id: shop.id,
                      rating: rating,
                      comment: comment
                    })
                  })
                    .then(res => res.json())
                    .then(data => {

                      if (data.status) {
                        Alert.alert("Review submitted successfully");
                      } else {
                        Alert.alert("Failed to submit review");
                      }

                    })
                    .catch(err => {
                      console.log(err);
                    });

                  setReviewVisible(false);
                  setRating(0);
                  setComment('');

                }}
              >
                <Text style={styles.submitText}>Submit</Text>
              </TouchableOpacity>

            </View>

          </View>
        </View>
      </Modal>
    </TouchableOpacity>

  );
};

export default ShopCard;

const styles = StyleSheet.create({
  shopCard: {
    backgroundColor: COLORS.card,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 24,
    elevation: 8,
    overflow: 'hidden',
  },
  shopImage: {
    width: '100%',
    height: 140,
  },
  shopInfoContainer: {
    padding: 16,
  },
  shopHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shopName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180,166,124,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  premiumText: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '700',
    marginLeft: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingNumber: {
    marginLeft: 8,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  shopAddress: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  timeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    backgroundColor: 'rgba(180,166,124,0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8
  },

  timeText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginLeft: 4
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },

  infoText: {
    marginLeft: 6,
    fontSize: 12,
    color: COLORS.textSecondary
  },
  offerButton: {
    marginTop: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  offerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  offerButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10
  },

  actionButton: {
    flexDirection: 'row',
    alignItems: 'center'
  },

  actionText: {
    marginLeft: 6,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500'
  },

  ratingContainer: {
    flexDirection: 'row',
    gap: 4
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },

  modalContainer: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 15
  },

  modalStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15
  },

  commentInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 15
  },

  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },

  cancelButton: {
    padding: 10
  },

  cancelText: {
    color: '#888'
  },

  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10
  },

  submitText: {
    color: '#fff',
    fontWeight: '600'
  },
  saveButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 6
  },
});