import { BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

// Hallitsee kameralupaa, luettua viivakoodia ja virheilmoituksia.
export function useBarcodeScanner() {
  const [permission, requestPermission, getPermission] = useCameraPermissions({ get: false });
  const [barcode, setBarcode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scanned = useRef(false);

  // Tarkistaa nykyisen kameraluvan pyytämättä sitä uudelleen.
  const refreshPermission = useCallback(async () => {
    try {
      await getPermission();
      setError(null);
    } catch (reason) {
      console.error('Kameraluvan tarkistaminen epäonnistui:', reason);
      setError('Kameraluvan tarkistaminen epäonnistui. Yritä uudelleen.');
    }
  }, [getPermission]);

  // Päivittää luvan myös silloin, kun käyttäjä palaa asetuksista sovellukseen.
  useEffect(() => {
    void refreshPermission();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshPermission();
    });
    return () => subscription.remove();
  }, [refreshPermission]);

  // Pyytää käyttäjältä luvan kameran käyttöön.
  async function askPermission() {
    setError(null);
    try {
      await requestPermission();
    } catch (reason) {
      console.error('Kameraluvan pyytäminen epäonnistui:', reason);
      setError('Kameraluvan pyytäminen epäonnistui. Yritä uudelleen.');
    }
  }

  // Tallentaa ensimmäisen viivakoodin ja estää saman lukukerran toistuvat havainnot.
  function onBarcodeScanned({ data }: BarcodeScanningResult) {
    if (scanned.current) return;
    scanned.current = true;
    setBarcode(data);
  }

  // Tyhjentää edellisen tuloksen ja aloittaa uuden lukukerran.
  function scanAgain() {
    scanned.current = false;
    setBarcode(null);
    setError(null);
  }

  return {
    permission, barcode, error, setError, askPermission, refreshPermission, onBarcodeScanned, scanAgain,
  };
}
