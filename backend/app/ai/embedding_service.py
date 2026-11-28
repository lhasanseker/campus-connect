"""Ortak anlamsal analiz altyapısı. Ana: sentence-transformers (çok dilli MiniLM). Yedek: TF-IDF (karakter n-gram)."""
import hashlib
import logging
import threading

import numpy as np

from ..config import AI_MODE, EMBEDDING_MODEL

log = logging.getLogger("embedding")


class EmbeddingService:
    def __init__(self):
        self.mode = "tfidf"
        self.model_name: str | None = None
        self._model = None
        self._cache: dict[str, np.ndarray] = {}
        self._lock = threading.Lock()
        self._hasher = None

    def load(self):
        if self._model is not None or self._hasher is not None:
            return
        if AI_MODE == "embedding":
            try:
                from sentence_transformers import SentenceTransformer
                self._model = SentenceTransformer(EMBEDDING_MODEL, device="cpu")
                self.mode, self.model_name = "embedding", EMBEDDING_MODEL
                log.info("Embedding modeli yüklendi: %s", EMBEDDING_MODEL)
                return
            except Exception as e:  # model yoksa yedek yönteme geç
                log.warning("Embedding modeli yüklenemedi (%s); TF-IDF yedeğine geçiliyor", e)
        from sklearn.feature_extraction.text import HashingVectorizer
        self._hasher = HashingVectorizer(analyzer="char_wb", ngram_range=(3, 5), n_features=2**18,
                                         alternate_sign=False, norm="l2")
        self.mode, self.model_name = "tfidf", None

    @property
    def method_label(self) -> str:
        return f"embedding:{self.model_name}" if self.mode == "embedding" else "tfidf-char-ngram (yedek)"

    def encode(self, texts: list[str]) -> np.ndarray:
        self.load()
        keys = [hashlib.sha1(t.encode("utf-8")).hexdigest() for t in texts]
        missing = [(k, t) for k, t in zip(keys, texts) if k not in self._cache]
        if missing:
            uniq = dict(missing)
            with self._lock:
                if self.mode == "embedding":
                    vecs = self._model.encode(list(uniq.values()), normalize_embeddings=True,
                                              batch_size=32, show_progress_bar=False)
                else:
                    vecs = self._hasher.transform(list(uniq.values())).toarray().astype(np.float32)
                for k, v in zip(uniq.keys(), vecs):
                    self._cache[k] = np.asarray(v, dtype=np.float32)
        dim = next(iter(self._cache.values())).shape[0] if self._cache else 1
        return np.stack([self._cache[k] for k in keys]) if keys else np.zeros((0, dim), np.float32)

    def encode_one(self, text: str) -> np.ndarray:
        return self.encode([text])[0]

    @staticmethod
    def cos(a: np.ndarray, b: np.ndarray) -> float:
        return float(np.dot(a, b))  # vektörler normalize

    def sim(self, a: str, b: str) -> float:
        if not a.strip() or not b.strip():
            return 0.0
        va, vb = self.encode([a, b])
        return self.cos(va, vb)


embeddings = EmbeddingService()
