import Constants from 'expo-constants';
import { Linking, View } from 'react-native';

import { Card, Divider, Icon, ListRow, Logo, ScreenContainer, Text } from '../../components';
import { APP_INFO } from '../../config';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatDate } from '../../utils/format';

const a = strings.about;
const GITHUB_PREFIX = 'https://github.com/';

const openUrl = (url: string) => () => void Linking.openURL(url).catch(() => undefined);

export function AboutScreen() {
  const theme = useTheme();
  const version = Constants.expoConfig?.version ?? strings.common.none;

  return (
    <ScreenContainer>
      <View
        style={{ alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.lg }}
      >
        <Logo size="large" />
        <Text variant="title">{strings.appName}</Text>
        <Text tone="textMuted" style={{ textAlign: 'center' }}>
          {strings.tagline}
        </Text>
      </View>

      <Card>
        <ListRow icon="pricetag-outline" label={a.version} value={version} />
        <Divider />
        <ListRow
          icon="calendar-outline"
          label={a.releaseDate}
          value={formatDate(APP_INFO.releaseDate)}
        />
        <Divider />
        <ListRow icon="person-outline" label={a.author} value={APP_INFO.author} />
      </Card>

      <Card>
        <Text variant="subtitle">{a.contact}</Text>
        <ListRow
          icon="logo-github"
          label={a.github}
          value={APP_INFO.github}
          onPress={openUrl(APP_INFO.githubUrl)}
          accessibilityHint={a.openLinkHint}
        />
        <ListRow
          icon="mail-outline"
          label={a.email}
          value={APP_INFO.email}
          onPress={openUrl(`mailto:${APP_INFO.email}`)}
          accessibilityHint={a.openLinkHint}
        />
        <ListRow
          icon="code-slash-outline"
          label={a.sourceCode}
          value={APP_INFO.repositoryUrl.replace(GITHUB_PREFIX, '')}
          onPress={openUrl(APP_INFO.repositoryUrl)}
          accessibilityHint={a.openLinkHint}
        />
        <ListRow
          icon="bug-outline"
          label={a.reportIssue}
          onPress={openUrl(APP_INFO.issuesUrl)}
          accessibilityHint={a.openLinkHint}
        />
      </Card>

      <Card>
        <Text variant="subtitle">{a.privacyTitle}</Text>
        {a.privacy.map((line) => (
          <View
            key={line}
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm }}
          >
            <Icon name="shield-checkmark-outline" color="success" />
            <Text style={{ flex: 1 }}>{line}</Text>
          </View>
        ))}
      </Card>

      <Text variant="caption" tone="textMuted" style={{ textAlign: 'center' }}>
        {a.madeBy(APP_INFO.author)}
      </Text>
    </ScreenContainer>
  );
}
