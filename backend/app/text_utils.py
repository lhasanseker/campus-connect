"""Türkçe metin yardımcıları: uzunluğu koruyan küçük harf, normalize, alfabetik sıralama anahtarı."""
import re

_TR_UPPER = str.maketrans({"I": "ı", "İ": "i"})
_ACCENTS = str.maketrans({"â": "a", "î": "i", "û": "u", "Â": "a", "Î": "i", "Û": "u"})
ALPHABET = "abcçdefgğhıijklmnoöprsştuüvyz"
_POS = {c: i for i, c in enumerate(ALPHABET)}


def tr_lower(s: str) -> str:
    """Uzunluğu koruyan Türkçe küçük harf dönüşümü."""
    return s.translate(_TR_UPPER).lower()


def norm(s: str | None) -> str:
    if not s:
        return ""
    return re.sub(r"\s+", " ", tr_lower(s).translate(_ACCENTS)).strip()


def tr_sort_key(s: str):
    out = []
    for ch in tr_lower(s):
        if ch in _POS:
            out.append(_POS[ch])
        elif ch == " ":
            out.append(-1)
        else:
            out.append(100 + ord(ch))
    return out


def tr_title(s: str) -> str:
    return " ".join(w[:1].translate(str.maketrans({"i": "İ", "ı": "I"})).upper() + w[1:] for w in s.split(" "))
