import { ImageSourcePropType } from "react-native";

const staticImages: Record<string, ImageSourcePropType> = {
  'ao_so_mi.jpg': require('../assets/store_images/ao_so_mi.jpg'),
  'giay_sneaker.jpg': require('../assets/store_images/giay_sneaker.jpg'),
  'balo_thoi_trang.jpg': require('../assets/store_images/balo_thoi_trang.jpg'),
  'mu_luoi_trai.jpg': require('../assets/store_images/mu_luoi_trai.jpg'),
  'tui_xach_nu.jpg': require('../assets/store_images/tui_xach_nu.jpg'),
  'default': require('../assets/store_images/hinh1.jpg'),
};

export const getProductImage = (imgName?: string | null): ImageSourcePropType => {
  if (!imgName) return staticImages['default'];
  
  if (imgName.startsWith('http')) {
    return { uri: imgName };
  }

  return staticImages[imgName] || staticImages['default'];
};