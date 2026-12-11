import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Linking, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { Navigation, MapPin, Clock, ExternalLink } from 'lucide-react-native';
import { WebView } from 'react-native-webview';

/**
 * Interactive OpenStreetMap + Leaflet + OSRM live tracking & route map.
 * Works 100% free with zero API keys on Android, iOS, and Web.
 */
export default function LiveMapView({
  origin,
  destination,
  originLabel = 'Professional',
  destinationLabel = 'Destination',
  distanceKm = null,
  etaMinutes = null,
  height = 250,
  showExternalNav = true,
}) {
  const dLat = destination?.lat ?? destination?.latitude ?? origin?.lat ?? origin?.latitude ?? 12.2958;
  const dLng = destination?.lng ?? destination?.longitude ?? origin?.lng ?? origin?.longitude ?? 76.6394;
  const oLat = origin?.lat ?? origin?.latitude ?? dLat;
  const oLng = origin?.lng ?? origin?.longitude ?? dLng;

  const html = useMemo(() => {
    const safeOriginLabel = String(originLabel).replace(/[<>"']/g, '');
    const safeDestLabel = String(destinationLabel).replace(/[<>"']/g, '');
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F1F5F9; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
    .pro-dot { width: 18px; height: 18px; background: #2563EB; border: 3px solid #FFF; border-radius: 50%; box-shadow: 0 2px 8px rgba(37,99,235,0.6); }
    .dest-pin { width: 18px; height: 18px; background: #059669; border: 3px solid #FFF; border-radius: 50%; box-shadow: 0 2px 8px rgba(5,150,105,0.6); }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const o = [${oLat}, ${oLng}];
    const d = [${dLat}, ${dLng}];
    const map = L.map('map', { zoomControl: false }).fitBounds([o, d], { padding: [36, 36], maxZoom: 15 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OSM'
    }).addTo(map);

    const proIcon = L.divIcon({ className: '', html: '<div class="pro-dot"></div>', iconSize: [24, 24], iconAnchor: [12, 12] });
    const destIcon = L.divIcon({ className: '', html: '<div class="dest-pin"></div>', iconSize: [24, 24], iconAnchor: [12, 12] });

    L.marker(o, { icon: proIcon }).addTo(map).bindPopup('${safeOriginLabel}');
    L.marker(d, { icon: destIcon }).addTo(map).bindPopup('${safeDestLabel}');

    const fallbackLine = L.polyline([o, d], { color: '#2563EB', weight: 4, dashArray: '6, 8', opacity: 0.7 }).addTo(map);

    fetch('https://router.project-osrm.org/route/v1/driving/${oLng},${oLat};${dLng},${dLat}?overview=full&geometries=geojson')
      .then(r => r.json())
      .then(data => {
        if (data && data.routes && data.routes[0] && data.routes[0].geometry) {
          map.removeLayer(fallbackLine);
          const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
          const routeLayer = L.polyline(coords, { color: '#2563EB', weight: 5, opacity: 0.9 }).addTo(map);
          map.fitBounds(routeLayer.getBounds(), { padding: [36, 36] });
        }
      })
      .catch(() => {});
  </script>
</body>
</html>`;
  }, [oLat, oLng, dLat, dLng, originLabel, destinationLabel]);

  const openDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${oLat},${oLng}&destination=${dLat},${dLng}&travelmode=driving`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <View style={[styles.mapBox, { height }]}>
        {Platform.OS === 'web' ? (
          React.createElement('iframe', {
            srcDoc: html,
            style: { border: 0, width: '100%', height: '100%' },
          })
        ) : (
          <WebView
            originWhitelist={['*']}
            source={{ html }}
            style={styles.webview}
            scrollEnabled={false}
            javaScriptEnabled
            domStorageEnabled
          />
        )}

        {(distanceKm !== null || etaMinutes !== null) && (
          <View style={styles.overlayBadge}>
            <Navigation size={13} color="#2563EB" />
            <Text style={styles.overlayText}>
              {distanceKm !== null ? `${Number(distanceKm).toFixed(1)} km` : 'Live'}
              {etaMinutes !== null ? ` • ~${etaMinutes} min` : ''}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#2563EB' }]} />
            <Text style={styles.legendText} numberOfLines={1}>{originLabel}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#059669' }]} />
            <Text style={styles.legendText} numberOfLines={1}>{destinationLabel}</Text>
          </View>
        </View>
        {showExternalNav && (
          <TouchableOpacity style={styles.navBtn} onPress={openDirections} activeOpacity={0.8}>
            <ExternalLink size={13} color="#FFF" />
            <Text style={styles.navBtnText}>Directions</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mapBox: {
    width: '100%',
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlayBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  overlayText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '48%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  navBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
