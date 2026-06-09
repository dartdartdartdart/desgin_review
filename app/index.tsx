import React, { useState, useRef, useMemo, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Switch, 
  Dimensions, 
  SafeAreaView 
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapView, { Marker, Polyline } from 'react-native-maps';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';

// ━━━━━━━━━━━━━━━━━━━━━━━
// TYPES & THEME
// ━━━━━━━━━━━━━━━━━━━━━━━
type RiskLevel = 'Safe' | 'Alert' | 'Warning' | 'Critical';

interface RouteOption {
  id: string;
  name: string;
  risk: RiskLevel;
  time: string;
  distance: string;
  color: string;
  coordinates: { latitude: number; longitude: number }[];
}

const THEME = {
  primary: '#1976D2',
  safe: '#4CAF50',
  alert: '#FFD54F',
  warning: '#FF9800',
  critical: '#F44336',
  background: '#F5F7FA',
  textMain: '#1F2937',
  textMuted: '#6B7280',
  cardBg: '#FFFFFF',
};

const { width } = Dimensions.get('window');

// ━━━━━━━━━━━━━━━━━━━━━━━
// FAKE DATA (Davao City)
// ━━━━━━━━━━━━━━━━━━━━━━━
const DAVAO_REGION = {
  latitude: 7.0736,
  longitude: 125.6110,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};

const START_LOC = { latitude: 7.0600, longitude: 125.6000 };
const END_LOC = { latitude: 7.0850, longitude: 125.6150 };

const MOCK_ROUTES: RouteOption[] = [
  {
    id: 'A',
    name: 'Route A',
    risk: 'Safe',
    time: '12 min',
    distance: '6.2 km',
    color: THEME.safe,
    coordinates: [
      START_LOC,
      { latitude: 7.0700, longitude: 125.6050 },
      { latitude: 7.0780, longitude: 125.6100 },
      END_LOC,
    ],
  },
  {
    id: 'B',
    name: 'Route B',
    risk: 'Alert',
    time: '10 min',
    distance: '5.8 km',
    color: THEME.alert,
    coordinates: [
      START_LOC,
      { latitude: 7.0650, longitude: 125.5950 },
      { latitude: 7.0750, longitude: 125.6000 },
      END_LOC,
    ],
  },
  {
    id: 'C',
    name: 'Route C',
    risk: 'Warning',
    time: '9 min',
    distance: '5.5 km',
    color: THEME.warning,
    coordinates: [
      START_LOC,
      { latitude: 7.0620, longitude: 125.6100 },
      { latitude: 7.0720, longitude: 125.6200 },
      END_LOC,
    ],
  },
];

// ━━━━━━━━━━━━━━━━━━━━━━━
// MAIN COMPONENT
// ━━━━━━━━━━━━━━━━━━━━━━━
export default function NavigationV2() {
  const bottomSheetRef = useRef<BottomSheet>(null);
  
  // States
  const [selectedRouteId, setSelectedRouteId] = useState<string>('A');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isSharingLocation, setIsSharingLocation] = useState<boolean>(false);

  // Bottom Sheet Configuration
  const snapPoints = useMemo(() => ['15%', '50%', '85%'], []);

  const selectedRoute = useMemo(
    () => MOCK_ROUTES.find((r) => r.id === selectedRouteId) || MOCK_ROUTES[0],
    [selectedRouteId]
  );

  // Actions
  const handleStartNavigation = useCallback(() => {
    setIsNavigating(true);
    bottomSheetRef.current?.snapToIndex(0); // Snap to 15%
  }, []);

  const handleStopNavigation = useCallback(() => {
    setIsNavigating(false);
    bottomSheetRef.current?.snapToIndex(1); // Return to 50% Route Selection
  }, []);

  // Helpers
  const getBadgeStyle = (risk: RiskLevel) => {
    switch (risk) {
      case 'Safe': return { bg: '#E8F5E9', text: THEME.safe };
      case 'Alert': return { bg: '#FFF8E1', text: '#D97706' }; // Darker yellow for text readability
      case 'Warning': return { bg: '#FFF3E0', text: THEME.warning };
      case 'Critical': return { bg: '#FFEBEE', text: THEME.critical };
      default: return { bg: '#F3F4F6', text: THEME.textMuted };
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      
      {/* 1. MAP VIEW */}
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={DAVAO_REGION}
        showsUserLocation={false}
        mapType="standard"
      >
        <Marker coordinate={START_LOC} title="You are here" />
        <Marker coordinate={END_LOC} title="Destination" pinColor={THEME.primary} />

        {/* Polylines */}
        {MOCK_ROUTES.map((route) => {
          const isSelected = route.id === selectedRouteId;
          return (
            <Polyline
              key={route.id}
              coordinates={route.coordinates}
              strokeColor={isSelected ? THEME.primary : '#9CA3AF'}
              strokeWidth={isSelected ? 6 : 4}
              zIndex={isSelected ? 10 : 1}
              style={{ opacity: isSelected ? 1 : 0.4 }}
            />
          );
        })}
      </MapView>

      {/* 2. SEARCH BAR OVERLAY */}
      {!isNavigating && (
        <SafeAreaView style={styles.searchContainer} pointerEvents="box-none">
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchText}>SM Lanang Premier, Davao City</Text>
          </View>
        </SafeAreaView>
      )}

      {/* 3. GORHOM BOTTOM SHEET */}
      <BottomSheet
        ref={bottomSheetRef}
        index={1} // Default to 50%
        snapPoints={snapPoints}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <BottomSheetScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* ========================================== */}
          {/* STATE: ACTIVE NAVIGATION (Visible at 15%)  */}
          {/* ========================================== */}
          {isNavigating ? (
            <View style={styles.activeNavContainer}>
              <View style={styles.navRow}>
                <View>
                  <Text style={styles.navEta}>{selectedRoute.time}</Text>
                  <Text style={styles.navSub}>{selectedRoute.distance} • Arrival 3:45 PM</Text>
                </View>
                <TouchableOpacity style={styles.endBtn} onPress={handleStopNavigation}>
                  <Text style={styles.endBtnText}>Exit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            
          /* ========================================== */
          /* STATE: ROUTE SELECTION                     */
          /* ========================================== */
            <>
              {/* SNAP POINT 1 (15%): Summary Header */}
              <View style={styles.summaryHeader}>
                <View style={styles.recommendedBadgeTop}>
                  <Text style={styles.recommendedBadgeText}>🏆 Recommended Route</Text>
                </View>
                <Text style={styles.summaryTitle}>{selectedRoute.name} Selected</Text>
                <View style={styles.summarySubRow}>
                  <View style={[styles.badge, { backgroundColor: getBadgeStyle(selectedRoute.risk).bg }]}>
                    <Text style={[styles.badgeText, { color: getBadgeStyle(selectedRoute.risk).text }]}>
                      {selectedRoute.risk === 'Safe' ? '🟢' : '⚠️'} {selectedRoute.risk}
                    </Text>
                  </View>
                  <Text style={styles.summaryMeta}> • {selectedRoute.time} • {selectedRoute.distance}</Text>
                </View>
              </View>

              {/* SNAP POINT 2 (50%): Generated Routes List */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Generated Routes</Text>
                
                {MOCK_ROUTES.map((route) => {
                  const isSelected = route.id === selectedRouteId;
                  const badgeStyle = getBadgeStyle(route.risk);

                  return (
                    <TouchableOpacity
                      key={route.id}
                      style={[styles.routeCard, isSelected && styles.routeCardSelected]}
                      onPress={() => setSelectedRouteId(route.id)}
                      activeOpacity={0.8}
                    >
                      {/* Inner Content */}
                      <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>{route.name}</Text>
                        <View style={[styles.badge, { backgroundColor: badgeStyle.bg }]}>
                          <Text style={[styles.badgeText, { color: badgeStyle.text }]}>
                            {route.risk}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.cardStats}>{route.time} • {route.distance}</Text>
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity style={styles.startNavBtn} onPress={handleStartNavigation}>
                  <Text style={styles.startNavBtnText}>Start Navigation</Text>
                </TouchableOpacity>
              </View>

              {/* SNAP POINT 3 (85%): Details & Settings */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Why Recommended</Text>
                <View style={styles.infoBox}>
                  <Text style={styles.infoTextBold}>Route A was recommended because:</Text>
                  <Text style={styles.infoText}>• Avoids 2 Alert sensors</Text>
                  <Text style={styles.infoText}>• Avoids 1 Warning zone</Text>
                  <Text style={styles.infoText}>• Lowest flood risk score</Text>
                  <Text style={styles.infoText}>• Best balance of safety and travel time</Text>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Safety Tools</Text>
                <View style={styles.locationCard}>
                  <View style={styles.locationTextContainer}>
                    <Text style={styles.locationTitle}>Location Sharing</Text>
                    <Text style={[styles.locationStatus, isSharingLocation && styles.locationStatusActive]}>
                      {isSharingLocation ? '🟢 Sharing Location' : 'OFF'}
                    </Text>
                  </View>
                  <Switch
                    value={isSharingLocation}
                    onValueChange={setIsSharingLocation}
                    trackColor={{ false: '#D1D5DB', true: THEME.safe }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>
            </>
          )}
        </BottomSheetScrollView>
      </BottomSheet>

    </GestureHandlerRootView>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━
// STYLES
// ━━━━━━━━━━━━━━━━━━━━━━━
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  
  // Search Bar
  searchContainer: {
    position: 'absolute',
    top: 20,
    width: '100%',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cardBg,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  searchText: {
    fontSize: 15,
    color: THEME.textMain,
    fontWeight: '500',
  },

  // Bottom Sheet Base
  sheetBackground: {
    backgroundColor: THEME.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  handleIndicator: {
    backgroundColor: '#D1D5DB',
    width: 40,
    height: 5,
    borderRadius: 5,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // Snap Point 1 (15% Header)
  summaryHeader: {
    height: 100, // Fixed height to fit nicely in 15% state
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 16,
  },
  recommendedBadgeTop: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  recommendedBadgeText: {
    color: '#D97706',
    fontSize: 12,
    fontWeight: '700',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textMain,
    marginBottom: 4,
  },
  summarySubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryMeta: {
    fontSize: 14,
    color: THEME.textMuted,
    fontWeight: '500',
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },

  // Route Cards
  routeCard: {
    backgroundColor: THEME.cardBg,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  routeCardSelected: {
    borderColor: THEME.primary,
    backgroundColor: '#F0F7FF',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textMain,
  },
  cardStats: {
    fontSize: 14,
    color: THEME.textMuted,
    fontWeight: '500',
  },

  // Badges
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  // Buttons
  startNavBtn: {
    backgroundColor: THEME.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startNavBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Info Box (85% View)
  infoBox: {
    backgroundColor: THEME.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoTextBold: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textMain,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: THEME.textMain,
    marginBottom: 4,
    lineHeight: 20,
  },

  // Location Sharing (85% View)
  locationCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.cardBg,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textMain,
    marginBottom: 4,
  },
  locationStatus: {
    fontSize: 13,
    color: THEME.textMuted,
  },
  locationStatusActive: {
    color: THEME.safe,
    fontWeight: '600',
  },

  // Active Navigation UI
  activeNavContainer: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navEta: {
    fontSize: 28,
    fontWeight: '700',
    color: THEME.safe,
    marginBottom: 4,
  },
  navSub: {
    fontSize: 15,
    color: THEME.textMuted,
    fontWeight: '500',
  },
  endBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  endBtnText: {
    color: THEME.textMain,
    fontWeight: '600',
    fontSize: 15,
  },
});