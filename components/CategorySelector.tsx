import React from 'react';
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Category } from '../constants/types';

interface Props {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}


const CategorySelector = ({ categories, selectedId, onSelect }:Props) => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        horizontal
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          const isActive = String(item.id) === selectedId;

          return (
            <TouchableOpacity
              style={[styles.item, isActive && styles.activeItem]}
              onPress={() => {
                onSelect(String(item.id));
                router.push({
                    pathname: "/categories",
                    params: { id: item.id 
                },
          });
              }}
            >
              <Text style={[styles.itemText, isActive && styles.activeText]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },

  item: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#EEE',
    borderRadius: 20,
    marginRight: 10,
  },

  activeItem: {
    backgroundColor: '#E91E63',
  },

  itemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  activeText: {
    color: '#FFF',
  },
});

export default CategorySelector;
