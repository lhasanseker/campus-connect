"""Profil ↔ profil eşleştirme: ortak alanlar (etiket + embedding) ve tamamlayıcı yetkinlikler."""
from .embedding_service import embeddings
from .profile_text import PView, join

WEIGHTS = {"interests": 0.25, "technologies": 0.25, "projects": 0.20, "skills": 0.15, "learning": 0.10, "hobbies": 0.05}
from ..vocab import COLLAB_OPTIONS, NOT_OPEN

OPEN = set(COLLAB_OPTIONS) - {NOT_OPEN}
BUSY = NOT_OPEN


def _sem(cos: float) -> float:
    lo, hi = (0.2, 0.65) if embeddings.mode == "embedding" else (0.05, 0.35)
    return max(0.0, min(1.0, (cos - lo) / (hi - lo)))


def _fields(v: PView) -> dict[str, tuple[dict[str, str], str]]:
    return {
        "interests": (v.nset("interests"), join(v.get("interests"))),
        "technologies": (v.nset("technologies", "project_techs"), join(v.get("technologies") + v.project_techs)),
        "projects": ({}, v.project_text),
        "skills": (v.nset("skills", "abilities"), join(v.get("skills") + v.get("abilities"))),
        "learning": (v.nset("learning"), join(v.get("learning"))),
        "hobbies": (v.nset("hobbies"), join(v.get("hobbies"))),
    }


def _offers(v: PView) -> dict[str, str]:
    return v.nset("skills", "technologies", "project_techs", "abilities")


def _complement(me: PView, other: PView) -> tuple[list[str], list[str]]:
    """me'nin ihtiyaçlarını (proje aranan yetkinlikleri + öğrenme hedefleri) other'ın sunduklarıyla karşıla."""
    offers = _offers(other)
    if not offers:
        return [], []
    needs_proj = {n.lower(): n for n in me.needs}
    needs_learn = {n.lower(): n for n in me.get("learning")}
    offer_names = list(offers.values())
    ov = embeddings.encode(offer_names)
    got_proj, got_learn = [], []
    for bucket, out in ((needs_proj, got_proj), (needs_learn, got_learn)):
        if not bucket:
            continue
        names = list(bucket.values())
        nv = embeddings.encode(names)
        sims = nv @ ov.T
        for i, need in enumerate(names):
            from ..text_utils import norm
            if norm(need) in offers:
                out.append(offers[norm(need)])
            # Kısa terimlerde model "Backend"/"Frontend"i ~0.88 benzer bulur; yalnızca neredeyse eş anlamlıları kabul et
            elif embeddings.mode == "embedding" and sims[i].max() > 0.93:
                out.append(offer_names[int(sims[i].argmax())])
    return sorted(set(got_proj)), sorted(set(got_learn) - set(got_proj))


def match(me: PView, other: PView, vecs_me: dict, vecs_other: dict) -> dict:
    fm, fo = _fields(me), _fields(other)
    common: dict[str, list[str]] = {}
    total = 0.0
    for g, w in WEIGHTS.items():
        tm, txm = fm[g]
        to, txo = fo[g]
        inter = [tm[k] for k in tm if k in to]
        common[g] = inter
        sem = _sem(embeddings.cos(vecs_me[g], vecs_other[g])) if txm.strip() and txo.strip() else 0.0
        ov = min(1.0, len(inter) / 2)
        total += w * (0.6 * ov + 0.4 * sem if inter or g == "projects" else 0.5 * sem)
    score = total * 100

    proj_hits, learn_hits = _complement(me, other)
    comp_n = len(proj_hits) + 0.5 * len(learn_hits)
    collab = set(other.get("collab"))
    comp_bonus = min(1.0, comp_n / 3) * (45 if collab & OPEN else 32)
    kind = "complementary" if (proj_hits or (learn_hits and comp_bonus >= 15)) and comp_bonus >= score * 0.3 else "common"
    score += comp_bonus
    if BUSY in collab:
        score *= 0.7

    reasons = []
    if proj_hits:
        reasons.append(f"Projen için ihtiyaç duyduğun {join(proj_hits[:4])} yetkinliklerine sahip.")
    if learn_hits:
        reasons.append(f"Öğrenmek istediğin {join(learn_hits[:3])} konusunda bilgi sahibi.")
    shared = (common["interests"] + common["technologies"])[:4]
    if shared:
        reasons.append(f"İkiniz de {join(shared)} ile ilgileniyorsunuz.")
    if common["hobbies"]:
        reasons.append(f"Ortak hobiler: {join(common['hobbies'][:3])}.")
    if common["learning"]:
        reasons.append(f"İkiniz de {join(common['learning'][:2])} öğrenmek istiyorsunuz.")
    similar_projects = []
    if other.project_titles and me.project_text and _sem(embeddings.cos(vecs_me["projects"], vecs_other["projects"])) > 0.45:
        similar_projects = other.project_titles[:2]
        reasons.append(f"Benzer proje: \"{similar_projects[0]}\".")
    if not reasons:
        reasons.append("Profilleriniz anlamsal olarak benzer (embedding benzerliği).")
    if BUSY in collab:
        reasons.append("Not: şu anda iş birliğine açık olmadığını belirtmiş.")
    return {
        "score": round(min(100.0, score), 1),
        "kind": kind,
        "reasons": reasons[:4],
        "common": {"interests": common["interests"], "technologies": common["technologies"],
                   "skills": common["skills"], "hobbies": common["hobbies"], "learning": common["learning"]},
        "complementary": proj_hits + learn_hits,
        "similar_projects": similar_projects,
    }


def field_vectors(v: PView) -> dict:
    f = _fields(v)
    names = list(f)
    vecs = embeddings.encode([f[n][1] if f[n][1].strip() else "-" for n in names])
    return dict(zip(names, vecs))
