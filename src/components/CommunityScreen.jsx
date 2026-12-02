import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import CommunityFeed from './community/CommunityFeed.jsx'
import CommunityChatPanel from './community/CommunityChatPanel.jsx'
import ProfileScreen from './ProfileScreen.jsx'

export default function CommunityScreen({ currentUserId, onOpenOwnProfile }) {
  const [selectedProfile, setSelectedProfile] = useState(null)

  const openProfile = (profile) => {
    if (profile.id === currentUserId) {
      setSelectedProfile(null)
      onOpenOwnProfile()
    } else {
      setSelectedProfile(profile)
    }
  }

  if (selectedProfile) {
    return (
      <ProfileScreen
        isPublic
        key={selectedProfile.id}
        onBack={() => setSelectedProfile(null)}
        onOpenProfile={openProfile}
        profile={selectedProfile}
        user={{ id: selectedProfile.id }}
      />
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.feed}>
        <CommunityFeed onOpenProfile={openProfile} />
      </View>
      <CommunityChatPanel />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row' },
  feed: { flex: 1 },
})