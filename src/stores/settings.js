import { ref } from 'vue';
import { defineStore } from 'pinia';
import api from '../services/api';

export const useSettingsStore = defineStore('settings', () => {
    const tetapan = ref({});
    const chipSedia = ref(false);
    const dimuat  = ref(false);
    const loading = ref(false);

    const muatTetapan = async (paksa = false) => {
        if ((dimuat.value && !paksa) || loading.value) return;
        loading.value = true;
        try {
            const res = await api.get('/settings');
            const map = {};
            for (const item of res.data.data) {
                map[item.kunci] = item.nilai === 1;
            }
            chipSedia.value = res.data.chip_sedia === true;
            tetapan.value = map;
            dimuat.value  = true;
        } catch {
            // Muatan pertama kekal fail-open; refresh gagal mengekalkan status terakhir.
            if (!dimuat.value) {
                tetapan.value = {
                    modul_kedai: true,
                    modul_bantuan: true,
                    modul_acara: true,
                    toyyibpay_enabled: true,
                };
                dimuat.value = true;
            }
        } finally {
            loading.value = false;
        }
    };

    const modulAktif = (kunci) => {
        if (['chip_enabled', 'manual_enabled'].includes(kunci)) return tetapan.value[kunci] === true;
        if (!dimuat.value) return true;
        return tetapan.value[kunci] !== false;
    };

    // Untuk admin update terus ke store tanpa fetch semula
    const setTetapan = (kunci, nilai) => {
        tetapan.value = { ...tetapan.value, [kunci]: nilai === 1 };
    };

    return { tetapan, chipSedia, dimuat, loading, muatTetapan, modulAktif, setTetapan };
});
