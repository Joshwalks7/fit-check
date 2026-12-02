import { Ionicons } from '@expo/vector-icons'
import { Pressable, View } from 'react-native'
import { colors, createThemedStyles } from '../theme/theme.js'

const tabs = [
  { name: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'Closet', icon: 'shirt-outline', activeIcon: 'shirt' },
  { name: 'Marketplace', icon: 'storefront-outline', activeIcon: 'storefront' },
  { name: 'Community', icon: 'people-outline', activeIcon: 'people' },
  { name: 'Profile', icon: 'person-circle-outline', activeIcon: 'person-circle' },
]

function BottomNav({ activeTab, onChange }) {
  return (
    <View style={styles.footer}>
      {tabs.map(({ name, icon, activeIcon }) => {
        const isActive = name === activeTab

        return (
          <Pressable
            key={name}
            accessibilityLabel={name}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(name)}
            style={styles.tab}
          >
            <Ionicons color={isActive ? colors.accent : colors.muted} name={isActive ? activeIcon : icon} size={26} />
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = createThemedStyles((c) => ({
  footer: {
    borderTopColor: c.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 18,
    paddingTop: 14,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    paddingVertical: 6,
  },
}))

export default BottomNav
