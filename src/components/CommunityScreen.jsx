import { useState } from 'react'
import CommunityFeed from './community/CommunityFeed.jsx'
import ProfileScreen from './ProfileScreen.jsx'

export default function CommunityScreen({ currentUserId, onOpenOwnProfile }) {
  const [selectedProfile, setSelectedProfile] = useState(null)
  // Tapping your own name or photo goes to your Profile tab instead of a public view.
  const openProfile = (profile) => {
    if (profile.id === currentUserId) {
      setSelectedProfile(null)
      onOpenOwnProfile()
    } else {
      setSelectedProfile(profile)
    }
  }
  if (selectedProfile) return <ProfileScreen isPublic key={selectedProfile.id} onBack={() => setSelectedProfile(null)} onOpenProfile={openProfile} profile={selectedProfile} user={{ id: selectedProfile.id }} />
  return <CommunityFeed onOpenProfile={openProfile} />
}
