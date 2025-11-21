import { ImageSourcePropType } from 'react-native';

export interface ProductWithoutCategory {
  id: string;
  name: string;
  price: string;
  image: ImageSourcePropType;
}