import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { fonts, palette } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tab = (title: string, icon: IconName, iconActive: IconName) => ({
  title,
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <Ionicons name={focused ? iconActive : icon} size={22} color={focused ? palette.dusk : palette.muted} />
  ),
});

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.dusk,
        tabBarInactiveTintColor: palette.muted,
        tabBarLabelStyle: { fontFamily: fonts.bodySemibold, fontSize: 11 },
        tabBarStyle: { backgroundColor: palette.mist, borderTopColor: palette.hairline },
        sceneStyle: { backgroundColor: palette.mist },
      }}>
      <Tabs.Screen name="index" options={tab('Today', 'flower-outline', 'flower')} />
      <Tabs.Screen name="calendar" options={tab('Calendar', 'calendar-outline', 'calendar')} />
      <Tabs.Screen name="learn" options={tab('Learn', 'book-outline', 'book')} />
      <Tabs.Screen name="me" options={tab('Me', 'person-outline', 'person')} />
    </Tabs>
  );
}
