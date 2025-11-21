import { ImageSourcePropType } from 'react-native';

export interface Product {
  id: string;
  name: string;
  price: string;
  image: ImageSourcePropType;
  categoryId: string;
}