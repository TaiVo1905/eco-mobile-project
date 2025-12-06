import React, { useState } from 'react';
import { Dimensions, View, Image, StyleSheet, Text } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';

const { width } = Dimensions.get('window');
const PAGE_WIDTH = width;
const BANNER_HEIGHT = width * 0.5;

type BannerProps = {
    item: {
        id: number;
        image: string;
        title: string;
    };
};

const HomeBanner = () => {
    const bannerData = [
        { id: 1, image: 'https://img.freepik.com/free-vector/flat-horizontal-sale-banner-template-photo_23-2149000923.jpg', title: 'Siêu Sale 11.11' },
        { id: 2, image: 'https://img.freepik.com/free-vector/gradient-horizontal-sale-banner-template-with-photo_23-2149000926.jpg', title: 'Giảm giá mùa hè' },
        { id: 3, image: 'https://img.freepik.com/free-vector/flat-horizontal-sale-banner-template-with-photo_23-2149000930.jpg', title: 'Flash Sale 50%' },
    ];

    const [activeIndex, setActiveIndex] = useState(0);

    const renderItem = ({ item }: BannerProps) => (
        <View style={styles.cardContainer}>
            <View style={styles.cardWrapper}>
                <Image
                    source={{ uri: item.image }}
                    style={styles.image}
                    resizeMode="cover"
                />
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Carousel
                loop
                width={PAGE_WIDTH}
                height={BANNER_HEIGHT}
                autoPlay={true}
                autoPlayInterval={3000}
                data={bannerData}
                scrollAnimationDuration={1000}
                onSnapToItem={(index) => setActiveIndex(index)}
                renderItem={renderItem}
                mode="parallax"
                modeConfig={{
                    parallaxScrollingScale: 0.9,
                    parallaxScrollingOffset: 50,
                }}
            />
            
            <View style={styles.paginationContainer}>
                {bannerData.map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            activeIndex === index ? styles.activeDot : styles.inactiveDot,
                        ]}
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginVertical: 15,
    },
    cardContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardWrapper: {
        width: '92%',
        height: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        backgroundColor: '#fff', 
    },
    image: {
        width: '100%',
        height: '100%',
    },
    paginationContainer: {
        flexDirection: 'row',
        position: 'absolute',
        bottom: 10,
        alignSelf: 'center',
    },
    dot: {
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },
    activeDot: {
        width: 24,
        backgroundColor: '#FF9A00',
    },
    inactiveDot: {
        width: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
    },
});

export default HomeBanner;