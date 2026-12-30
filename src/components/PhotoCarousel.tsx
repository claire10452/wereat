import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  View
} from "react-native";
import { radius } from "@/theme";
import { photoSource } from "@/services/foodPhotos";

const WIDTH = Dimensions.get("window").width;

export function PhotoCarousel({ photos, height = 240 }: { photos: (string | number)[]; height?: number }) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / WIDTH);
    if (i !== index) setIndex(i);
  };

  if (photos.length === 0) {
    return <View style={[styles.empty, { height }]}><Text style={{ fontSize: 40 }}>🍽️</Text></View>;
  }

  return (
    <View>
      <FlatList
        ref={listRef}
        data={photos}
        keyExtractor={(p, i) => `${String(p)}-${i}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <Image source={photoSource(item)} style={{ width: WIDTH, height }} resizeMode="cover" />
        )}
      />
      <View style={styles.dots}>
        {photos.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === index && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    width: WIDTH,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F1ED",
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl
  },
  dots: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6
  },
  dot: { width: 7, height: 7, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.55)" },
  dotActive: { backgroundColor: "#fff", width: 18 }
});
