import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, SafeAreaView, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from './lib/supabase.js'
import { getProfile } from './services/profile.js'
import BottomNav from './components/BottomNav.jsx'
import ClosetScreen from './components/ClosetScreen.jsx'
import CommunityScreen from './components/CommunityScreen.jsx'
import HomeScreen from './components/HomeScreen.jsx'
import AddItemScreen from './components/AddItemScreen.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import MarketplaceScreen from './components/MarketplaceScreen.jsx'
import CreateListingScreen from './components/CreateListingScreen.jsx'
import MyListingsScreen from './components/MyListingsScreen.jsx'
import ChatScreen from './components/ChatScreen.jsx'
import ProfileScreen from './components/ProfileScreen.jsx'
import DocumentOutfitScreen from './components/DocumentOutfitScreen.jsx'
import { startListingConversation } from './services/chat.js'
import { getAccountSettings } from './services/settings.js'
import { ThemeContext, createThemedStyles, getAccentColor, getThemeMode, setAccentColor, setThemeMode } from './theme/theme.js'

const THEME_STORAGE_KEY = 'fitcheck.theme'
const ACCENT_STORAGE_KEY = 'fitcheck.accent'

function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [activeTab, setActiveTab] = useState('Home')
  const [showAddItem, setShowAddItem] = useState(false)
  const [showCreateListing, setShowCreateListing] = useState(false)
  const [showMyListings, setShowMyListings] = useState(false)
  const [chatConversationId, setChatConversationId] = useState(null)
  const [chatConversation, setChatConversation] = useState(null)
  const [myMarketplaceInitialTab, setMyMarketplaceInitialTab] = useState('listings')
  const [showDocumentOutfit, setShowDocumentOutfit] = useState(false)
  const [preselectedItemId, setPreselectedItemId] = useState(null)
  const [initialWornOn, setInitialWornOn] = useState(null)
  const [fitRefreshKey, setFitRefreshKey] = useState(0)
  const [sharedToday, setSharedToday] = useState(false)
  const [themeMode, setThemeModeState] = useState(getThemeMode)
  const [accentColor, setAccentColorState] = useState(getAccentColor)
  const sessionUserIdRef = useRef(null)

  // Updating the module-level mode before the state change means the whole
  // tree re-renders against the new palette.
  const changeTheme = useCallback((mode) => {
    setThemeMode(mode)
    setThemeModeState(getThemeMode())
    AsyncStorage.setItem(THEME_STORAGE_KEY, getThemeMode()).catch(() => {})
  }, [])
  const changeAccent = useCallback((accent) => {
    setAccentColor(accent)
    setAccentColorState(getAccentColor())
    AsyncStorage.setItem(ACCENT_STORAGE_KEY, getAccentColor()).catch(() => {})
  }, [])
  const themeValue = useMemo(
    () => ({ mode: themeMode, setMode: changeTheme, accent: accentColor, setAccent: changeAccent }),
    [themeMode, changeTheme, accentColor, changeAccent],
  )

  useEffect(() => {
    AsyncStorage.multiGet([THEME_STORAGE_KEY, ACCENT_STORAGE_KEY])
      .then(([[, storedMode], [, storedAccent]]) => {
        if (storedMode) changeTheme(storedMode)
        if (storedAccent) changeAccent(storedAccent)
      })
      .catch(() => {})
  }, [changeTheme, changeAccent])

  const openDocumentOutfit = (wornOn = null, itemId = null) => {
    setInitialWornOn(wornOn)
    setPreselectedItemId(itemId)
    setShowDocumentOutfit(true)
  }

  useEffect(() => {
    // Check current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    // Listen for changes to auth state (login, logout)
    // Only clear the profile when the signed-in user actually changes, so token
    // refreshes and password updates don't drop it.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const nextUserId = nextSession?.user?.id ?? null
      if (nextUserId !== sessionUserIdRef.current) setProfile(null)
      sessionUserIdRef.current = nextUserId
      setSession(nextSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  const openListingConversation = async (listing) => {
    try {
      const conversationId = await startListingConversation(listing.listing_id)
      setChatConversation(null)
      setChatConversationId(conversationId)
    } catch (error) {
      Alert.alert('Could not start conversation', error?.message || 'Please try again.')
    }
  }

  useEffect(() => {
    let cancelled = false

    if (!userId) return () => { cancelled = true }

    getProfile(userId)
      .then((data) => {
        if (!cancelled) setProfile(data)
      })
      .catch((error) => {
        if (!cancelled) {
          setProfile(null)
          Alert.alert('Could not load profile', error.message)
        }
      })

    // Apply the theme saved on the account, if the settings columns exist.
    getAccountSettings()
      .then((settings) => {
        if (cancelled) return
        changeTheme(settings.theme)
        changeAccent(settings.accentColor)
      })
      .catch(() => {})

    return () => { cancelled = true }
  }, [userId, changeTheme, changeAccent])

  const renderScreen = () => {
    // If user is not logged in, show the Login screen
    if (!session) {
      return <LoginScreen />
    }

    if (showAddItem) {
      return <AddItemScreen onBack={() => setShowAddItem(false)} />
    }

    if (showCreateListing) {
      return <CreateListingScreen onBack={() => setShowCreateListing(false)} />
    }

    if (chatConversationId) {
      return <ChatScreen conversation={chatConversation} conversationId={chatConversationId} onBack={() => { setChatConversationId(null); setMyMarketplaceInitialTab('messages'); setShowMyListings(true) }} />
    }

    if (showMyListings) {
      return <MyListingsScreen initialTab={myMarketplaceInitialTab} onBack={() => setShowMyListings(false)} onOpenConversation={(conversationId, conversation) => { setChatConversation(conversation); setChatConversationId(conversationId) }} />
    }

    if (showDocumentOutfit) {
      return <DocumentOutfitScreen initialItemId={preselectedItemId} initialWornOn={initialWornOn} onBack={() => setShowDocumentOutfit(false)} onSaved={({ shared }) => { setSharedToday(shared); setFitRefreshKey((key) => key + 1) }} userId={session.user.id} />
    }

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screen}>
          {activeTab === 'Closet' ? (
            <ClosetScreen onAddItem={() => setShowAddItem(true)} />
          ) : activeTab === 'Marketplace' ? (
            <MarketplaceScreen onCreateListing={() => setShowCreateListing(true)} onMessageSeller={openListingConversation} onMyListings={() => setShowMyListings(true)} />
          ) : activeTab === 'Community' ? (
            <CommunityScreen currentUserId={session.user.id} onOpenOwnProfile={() => setActiveTab('Profile')} />
          ) : activeTab === 'Profile' ? (
            <ProfileScreen user={session.user} profile={profile} setProfile={setProfile} />
          ) : (
            <HomeScreen fitRefreshKey={fitRefreshKey} onOpenProfile={() => setActiveTab('Profile')} onListForgotten={() => setActiveTab('Marketplace')} onRecordPast={() => openDocumentOutfit('')} onRecordToday={() => openDocumentOutfit()} onWearForgotten={(item) => openDocumentOutfit(null, item.id)} profile={profile} sharedToday={sharedToday} user={session.user} />
          )}
          <BottomNav activeTab={activeTab} onChange={setActiveTab} />
        </View>
      </SafeAreaView>
    )
  }

  return (
    <ThemeContext.Provider value={themeValue}>
      <View style={styles.root}>{renderScreen()}</View>
    </ThemeContext.Provider>
  )
}

const styles = createThemedStyles((c) => ({
  root: {
    backgroundColor: c.background,
    flex: 1,
  },
  safeArea: {
    backgroundColor: c.background,
    flex: 1,
  },
  screen: {
    flex: 1,
  },
}))

export default App
