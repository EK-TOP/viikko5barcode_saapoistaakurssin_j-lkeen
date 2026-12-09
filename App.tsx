import { CameraView } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { Button, Linking, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useBarcodeScanner } from './hooks/useBarcodeScanner';
import { styles } from './styles';

// näyttää kameraluvan, kameran tai luetun viivakoodin riippuen tilanteesta tilanteen.
export default function App() {
  const { permission, barcode, error, setError, askPermission, refreshPermission, onBarcodeScanned, scanAgain } =
    useBarcodeScanner();

  // avaa laitteen asetukset, jos kameralupaa ei voi enää pyytää.
  async function openSettings() {
    try {
      await Linking.openSettings();
    } catch (reason) {
      console.error('Asetusten avaaminen epäonnistui:', reason);
      setError('Asetusten avaaminen epäonnistui. Avaa asetukset itse.'); //user näkymä
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <Text style={styles.title}>Viivakoodinlukija</Text>
        {error && <Text style={styles.message}>{error}</Text>}
        {/* näyttää lupa näkymän tai pyynnön ennen kameran käyttöä,  */}
        {!permission ? (
          error ? (
            <Button title="Yritä uudelleen" onPress={refreshPermission} />
          ) : (
            <Text style={styles.message}>Tarkistetaan kameralupaa...</Text>
          )
        ) : !permission.granted ? (
          <>
            <Text style={styles.message}>Viivakoodin lukeminen tarvitsee kameraluvan.</Text>
            {permission.canAskAgain ? (
              <Button title="Salli kamera" onPress={askPermission} />
            ) : (
              <Button title="Avaa asetukset" onPress={openSettings} />
            )}
          </>
        ) : barcode !== null ? (
          <>
            {/* luettu koodi näkyy tekstinä, muuten viivakoodin ensimmäiset nollat katoavat näkivistä */}
            <Text style={styles.message}>Viivakoodi:</Text>
            <Text style={styles.barcode} selectable>{barcode}</Text>
            <Button title="Lue uudelleen" onPress={scanAgain} />
          </>
        ) : error ? (
          <Button title="Yritä uudelleen" onPress={scanAgain} />
        ) : (
          <>
            <Text style={styles.message}>Kohdista kamera EAN-viivakoodiin.</Text>
            {/* takakamera lukee EAN-13- ja EAN-8-koodeja. toimii myös tietokoneen webkameralla (huonosti kylläkin) */}
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8'] }}
              onBarcodeScanned={onBarcodeScanned}
              onMountError={({ message }) => {
                console.error('Kameran käynnistäminen epäonnistui:', message);
                setError('Kameraa ei voitu käynnistää. Tarkista kamera ja yritä uudelleen.');
              }}
            />
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
