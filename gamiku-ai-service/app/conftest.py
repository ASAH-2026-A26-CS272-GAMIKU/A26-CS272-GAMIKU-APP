import pytest

import main
from rekomendasi_ai import PembuatRekomendasi


@pytest.fixture(autouse=True)
def matikan_ai_secara_bawaan(monkeypatch):
    """Uji tidak boleh memanggil layanan AI sungguhan, walau GEMINI_API_KEY terisi di komputer."""
    monkeypatch.setattr(main, "rekomendasi_ai", PembuatRekomendasi(api_key=""))
