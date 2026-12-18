import { useState } from 'react';
import { fetchStokInsight, askAsistenStok } from '../services/aiService';

export function PanelAiStokGamiku({ stokItems = [], catatanOperasional = '' }) {
  const [insightResult, setInsightResult] = useState(null);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState('');

  const [pertanyaan, setPertanyaan] = useState('');
  const [jawabanAi, setJawabanAi] = useState('');
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [chatError, setChatError] = useState('');

  const handleGenerateInsight = async () => {
    setInsightError('');
    setIsLoadingInsight(true);
    try {
      const res = await fetchStokInsight({
        items: stokItems,
        catatanTambahan: catatanOperasional,
      });
      setInsightResult(res);
    } catch (err) {
      setInsightError(err?.message || 'Gagal memuat insight stok.');
    } finally {
      setIsLoadingInsight(false);
    }
  };

  const handleAskAssistant = async (e) => {
    e.preventDefault();
    setChatError('');
    setIsLoadingChat(true);
    try {
      const res = await askAsistenStok({
        pertanyaan,
        items: stokItems,
      });
      setJawabanAi(res?.jawaban || '');
    } catch (err) {
      setChatError(err?.message || 'Gagal menghubungi asisten stok.');
    } finally {
      setIsLoadingChat(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Bagian 1: Insight & Prioritas Restock */}
      <div>
        <button
          type="button"
          onClick={handleGenerateInsight}
          disabled={isLoadingInsight || stokItems.length === 0}
        >
          {isLoadingInsight ? 'Menganalisis stok...' : 'Analisis Stok & Prioritas Restock'}
        </button>

        {insightError && <p role="alert">{insightError}</p>}

        {insightResult && (
          <div>
            <p>
              Model: {insightResult.model} | Item diproses: {insightResult.jumlah_item}
            </p>
            <pre>{insightResult.insight}</pre>
          </div>
        )}
      </div>

      {/* Bagian 2: Asisten Stok */}
      <form onSubmit={handleAskAssistant}>
        <input
          type="text"
          value={pertanyaan}
          onChange={(e) => setPertanyaan(e.target.value)}
          placeholder="Tanyakan prioritas restock atau kondisi stok Gamiku..."
          disabled={isLoadingChat}
        />
        <button type="submit" disabled={isLoadingChat}>
          {isLoadingChat ? 'Mengirim...' : 'Tanya Asisten Stok'}
        </button>

        {chatError && <p role="alert">{chatError}</p>}
        {jawabanAi && <p>{jawabanAi}</p>}
      </form>
    </section>
  );
}