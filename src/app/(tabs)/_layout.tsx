import { Tabs } from 'expo-router';

import { Text } from '../../components';
import { strings } from '../../strings';
import { useTheme } from '../../theme';

const tabs = [
  { name: 'index', title: strings.tabs.home },
  { name: 'reading', title: strings.tabs.reading },
  { name: 'forecast', title: strings.tabs.forecast },
  { name: 'settings', title: strings.tabs.settings },
] as const;

export default function TabsLayout() {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIconStyle: { display: 'none' },
        tabBarItemStyle: { justifyContent: 'center', minHeight: theme.sizes.minTouch },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            // Active tab is bold as well as colored (not color alone).
            tabBarLabel: ({ focused }) => (
              <Text
                variant="caption"
                tone={focused ? 'primary' : 'textMuted'}
                style={{ fontWeight: focused ? theme.fontWeights.bold : theme.fontWeights.regular }}
              >
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
