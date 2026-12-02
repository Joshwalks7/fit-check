import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import CommunityFeed from './community/CommunityFeed.jsx'
import CommunityChatPanel from './community/CommunityChatPanel.jsx'
import ProfileScreen from './ProfileScreen.jsx'

export default function CommunityScreen() {
  const [selectedProfile, setSelectedProfile] = useState(null)
  if (selectedProfile) return <ProfileScreen isPublic onBack={() => setSelectedProfile(null)} profile={selectedProfile} user={{ id: selectedProfile.id }} />
  return <View style={styles.container}><View style={styles.feed}><CommunityFeed onOpenProfile={setSelectedProfile} /></View><CommunityChatPanel /></View>
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row' },
  feed: { flex: 1 },
})
