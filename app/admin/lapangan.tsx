import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { Court, formatRupiah, JenisLapangan } from '../../lib/types';
import { ArenaHeader } from '../../components/ArenaHeader';
import { AppButton } from '../../components/AppButton';
import { EmptyState, SkeletonBlock } from '../../components/StateViews';
import { colors, fonts, radius, spacing, touchTarget } from '../../lib/theme';

export default function AdminLapanganScreen() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Court | null>(null);

  const [nama, setNama] = useState('');
  const [jenis, setJenis] = useState<JenisLapangan>('futsal');
  const [harga, setHarga] = useState('');
  const [aktif, setAktif] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCourts = useCallback(async () => {
    const { data, error } = await supabase.from('courts').select('*').order('id');
    if (error) {
      Alert.alert('Gagal', 'Data lapangan gagal dimuat.');
    } else {
      setCourts((data ?? []) as Court[]);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadCourts();
    }, [loadCourts])
  );

  const openAdd = () => {
    setEditing(null);
    setNama('');
    setJenis('futsal');
    setHarga('');
    setAktif(true);
    setModalVisible(true);
  };

  const openEdit = (court: Court) => {
    setEditing(court);
    setNama(court.nama);
    setJenis(court.jenis);
    setHarga(String(court.harga_per_jam));
    setAktif(court.aktif);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const parsedHarga = parseInt(harga.replace(/\D/g, ''), 10);
    if (!nama.trim() || isNaN(parsedHarga) || parsedHarga <= 0) {
      Alert.alert('Validasi', 'Nama dan harga per jam yang valid wajib diisi.');
      return;
    }

    setSaving(true);
    const payload = {
      nama: nama.trim(),
      jenis,
      harga_per_jam: parsedHarga,
      aktif,
    };

    const { error } = editing
      ? await supabase.from('courts').update(payload).eq('id', editing.id)
      : await supabase.from('courts').insert(payload);

    setSaving(false);

    if (error) {
      Alert.alert('Gagal', error.message);
      return;
    }

    setModalVisible(false);
    void loadCourts();
  };

  return (
    <View style={styles.screen}>
      <ArenaHeader
        eyebrow="KELOLA ARENA"
        title="Daftar Lapangan"
        subtitle={`${courts.filter((c) => c.aktif).length} aktif dari ${courts.length} lapangan`}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadCourts();
            }}
            colors={[colors.biruArena]}
          />
        }
      >
        {loading ? (
          <>
            <SkeletonBlock height={88} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={88} style={{ marginBottom: spacing.md }} />
            <SkeletonBlock height={88} />
          </>
        ) : courts.length === 0 ? (
          <EmptyState
            icon="football-outline"
            title="Belum ada lapangan"
            description="Tekan tombol Tambah lapangan di bawah untuk mulai menambahkan arena."
          />
        ) : (
          courts.map((court) => {
            const isFutsal = court.jenis === 'futsal';
            return (
              <Pressable key={court.id} style={styles.card} onPress={() => openEdit(court)}>
                {court.foto_url ? (
                  <Image source={{ uri: court.foto_url }} style={styles.thumb} />
                ) : (
                  <View
                    style={[
                      styles.thumbPlaceholder,
                      { backgroundColor: isFutsal ? colors.latarSukses : colors.latarBiruMuda },
                    ]}
                  >
                    {isFutsal ? (
                      <Ionicons
                        name="football-outline"
                        size={24}
                        color={colors.hijauLapangan}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name="badminton"
                        size={24}
                        color={colors.biruArena}
                      />
                    )}
                  </View>
                )}

                <View style={styles.cardInfo}>
                  <Text style={styles.courtName} numberOfLines={1}>
                    {court.nama}
                  </Text>
                  <Text style={styles.metaText}>
                    {isFutsal ? 'Futsal' : 'Badminton'} • {formatRupiah(court.harga_per_jam)}/jam
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: court.aktif ? colors.hijauLapangan : colors.perak },
                    ]}
                  >
                    <Ionicons
                      name={court.aktif ? 'checkmark-circle-outline' : 'pause-circle-outline'}
                      size={12}
                      color={court.aktif ? colors.putih : colors.dongker}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: court.aktif ? colors.putih : colors.dongker },
                      ]}
                    >
                      {court.aktif ? 'Aktif' : 'Nonaktif'}
                    </Text>
                  </View>
                </View>

                <View style={styles.editIconWrap}>
                  <Ionicons name="create-outline" size={20} color={colors.biruArena} />
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <View style={styles.footerBar}>
        <AppButton title="Tambah lapangan" onPress={openAdd} icon="add-outline" />
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editing ? 'Ubah Lapangan' : 'Tambah Lapangan'}
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                hitSlop={8}
                accessibilityLabel="Tutup"
              >
                <Ionicons name="close" size={24} color={colors.teksSekunder} />
              </Pressable>
            </View>

            <Text style={styles.label}>Nama Lapangan</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Futsal Sintetis A"
              placeholderTextColor={colors.teksRedup}
              value={nama}
              onChangeText={setNama}
            />

            <Text style={styles.label}>Jenis</Text>
            <View style={styles.segmentRow}>
              <Pressable
                style={[styles.segmentBtn, jenis === 'futsal' && styles.segmentActive]}
                onPress={() => setJenis('futsal')}
              >
                <Text style={[styles.segmentText, jenis === 'futsal' && styles.segmentTextActive]}>
                  Futsal
                </Text>
              </Pressable>
              <Pressable
                style={[styles.segmentBtn, jenis === 'badminton' && styles.segmentActive]}
                onPress={() => setJenis('badminton')}
              >
                <Text
                  style={[styles.segmentText, jenis === 'badminton' && styles.segmentTextActive]}
                >
                  Badminton
                </Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Harga per Jam (Rp)</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 150000"
              placeholderTextColor={colors.teksRedup}
              keyboardType="numeric"
              value={harga}
              onChangeText={setHarga}
            />

            <View style={styles.switchRow}>
              <Text style={styles.label}>Status Aktif</Text>
              <Switch
                value={aktif}
                onValueChange={setAktif}
                trackColor={{ false: colors.perak, true: colors.hijauLapangan }}
              />
            </View>

            <View style={styles.modalActions}>
              <AppButton
                title="Batal"
                variant="secondary"
                compact
                onPress={() => setModalVisible(false)}
                disabled={saving}
                style={styles.actionFlex}
              />
              <AppButton
                title={saving ? 'Menyimpan...' : 'Simpan'}
                variant="primary"
                compact
                loading={saving}
                onPress={handleSave}
                style={styles.actionFlex}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.platinum,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.perak,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: radius.button,
    marginRight: spacing.md,
  },
  thumbPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: radius.button,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  cardInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  courtName: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.dongker,
    lineHeight: 24,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.teksSekunder,
    marginTop: 2,
    marginBottom: 6,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  editIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.latarBiruMuda,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerBar: {
    backgroundColor: colors.putih,
    borderTopWidth: 1,
    borderTopColor: colors.perak,
    padding: spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 22, 48, 0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.putih,
    borderRadius: radius.card,
    padding: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.biruArena,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.dongker,
    marginBottom: spacing.xs,
  },
  input: {
    height: touchTarget,
    borderWidth: 1,
    borderColor: colors.perak,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.dongker,
    marginBottom: spacing.md,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  segmentBtn: {
    flex: 1,
    height: touchTarget,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.perak,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: colors.biruArena,
    borderColor: colors.biruArena,
  },
  segmentText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.dongker,
  },
  segmentTextActive: {
    color: colors.putih,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionFlex: {
    flex: 1,
  },
});
