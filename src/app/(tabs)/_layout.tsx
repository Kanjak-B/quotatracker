import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '../../components';
import { HeaderTitle } from '../../features/shared/HeaderTitle';
import { ThemeToggle } from '../../features/shared/ThemeToggle';
import { strings } from '../../strings';
import { useTheme } from '../../theme';

const tabs: readonly { name: string; title: string; icon: IconName; activeIcon: IconName }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'home-outline', activeIcon: 'home' },
  { name: 'reading', title: strings.tabs.reading, icon: 'create-outline', activeIcon: 'create' },
  {
    name: 'forecast',
    title: strings.tabs.forecast,
    icon: 'calendar-outline',
    activeIcon: 'calendar',
  },
  {
    name: 'settings',
    title: strings.tabs.settings,
    icon: 'settings-outline',
    activeIcon: 'settings',
  },
];

function TabIcon({ icon, focused }: { icon: IconName; focused: boolean }) {
  const theme = useTheme();
  return (
    // Active tab: filled icon inside a tinted pill (not color alone).
    <View
      style={{
        width: theme.sizes.tabPillWidth,
        height: theme.sizes.tabPillHeight,
        borderRadius: theme.radii.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? theme.colors.primarySoft : 'transparent',
      }}
    >
      <Icon name={icon} color={focused ? 'primary' : 'textMuted'} />
    </View>
  );
}

export default function TabsLayout() {
  const theme = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        headerRight: () => (
          <View style={{ marginRight: theme.spacing.md }}>
            <ThemeToggle />
          </View>
        ),
        sceneStyle: { backgroundColor: colors.background },
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: theme.sizes.tabBarHeight + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: theme.spacing.sm,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            headerTitle: () => <HeaderTitle title={tab.title} />,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused }) => (
              <TabIcon icon={focused ? tab.activeIcon : tab.icon} focused={focused} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
