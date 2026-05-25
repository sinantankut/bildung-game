import { useFonts } from '@expo-google-fonts/playfair-display';
import {
  PlayfairDisplay_700Bold,
  PlayfairDisplay_600SemiBold,
} from '@expo-google-fonts/playfair-display';
import {
  Lora_400Regular,
  Lora_500Medium,
} from '@expo-google-fonts/lora';
import {
  CourierPrime_400Regular,
} from '@expo-google-fonts/courier-prime';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';

export function useAppFonts() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_700Bold,
    PlayfairDisplay_600SemiBold,
    Lora_400Regular,
    Lora_500Medium,
    CourierPrime_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  return { fontsLoaded, fontError };
}
