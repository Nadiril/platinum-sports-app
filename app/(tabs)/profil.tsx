import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth';
import { ArenaHeader } from '../../components/ArenaHeader';
import { AppButton } from '../../components/AppButton';
import { colors, fonts, radius, spacing } from '../../lib/theme';

export default function ProfilScreen() {
  const { user, profile, signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert('Keluar Akun', 'Apakah Anda yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="AKUN MEMBER"
        title="Profil"
        subtitle="Informasi akun Platinum Sports Anda."
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={30} color={colors.putih} />
            </View>
            <View style={styles.avatarInfo}>
              <Text style={styles.name}>{profile?.nama ?? 'Pengguna'}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>
                  {profile?.role === 'admin' ? 'Admin' : 'Member'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.iconCircle}>
              <Ionicons name="person-outline" size={18} color={colors.biruArena} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <Text style={styles.value}>{profile?.nama ?? '-'}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconCircle}>
              <Ionicons name="mail-outline" size={18} color={colors.biruArena} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>{user?.email ?? '-'}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.biruArena} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.label}>Peran</Text>
              <Text style={styles.value}>{profile?.role ?? 'pengguna'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.infoNote}>
          <Ionicons name="location-outline" size={18} color={colors.teksSekunder} />
          <Text style={styles.infoNoteText}>
            Pembayaran booking dilakukan langsung di lokasi sebelum jam bermain.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footerBar}>
        <AppButton
          title="Keluar"
          variant="danger"
          onPress={handleLogout}
          icon="log-out-outline"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.platinum,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.lg,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.biruArena,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarInfo: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.dongker,
    marginBottom: 4,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.latarBiruMuda,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.biruArena,
  },
  divider: {
    height: 1,
    backgroundColor: colors.platinum,
    marginVertical: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.latarBiruMuda,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksRedup,
    marginBottom: 1,
  },
  value: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.dongker,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.lg,
  },
  infoNoteText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.teksSekunder,
  },
  footerBar: {
    backgroundColor: colors.putih,
    borderTopWidth: 1,
    borderTopColor: colors.perak,
    padding: spacing.lg,
  },
});
