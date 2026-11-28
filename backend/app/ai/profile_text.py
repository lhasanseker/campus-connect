"""Profil → eşleştirme için alan grupları (etiket kümeleri + metin)."""
from dataclasses import dataclass, field

from ..models import User
from ..text_utils import norm

TAG_FIELDS = {"interests": "interest", "hobbies": "hobby", "skills": "skill", "abilities": "ability",
              "technologies": "technology", "learning": "learning",
              "languages": "language", "collab": "collab"}


@dataclass
class PView:
    user: User
    tags: dict[str, list[str]] = field(default_factory=dict)   # alan adı -> değerler
    project_text: str = ""
    project_titles: list[str] = field(default_factory=list)
    project_techs: list[str] = field(default_factory=list)
    needs: list[str] = field(default_factory=list)              # aranan yetkinlikler (ekip arkadaşı arayan projeler)

    def get(self, f: str) -> list[str]:
        return self.tags.get(f, [])

    def nset(self, *fields: str) -> dict[str, str]:
        out = {}
        for f in fields:
            vals = self.project_techs if f == "project_techs" else self.get(f)
            for v in vals:
                out.setdefault(norm(v), v)
        return out


def build_view(u: User) -> PView:
    tags: dict[str, list[str]] = {f: [] for f in TAG_FIELDS}
    rev = {v: k for k, v in TAG_FIELDS.items()}
    for t in u.tags:
        if t.tag_type in rev:
            tags[rev[t.tag_type]].append(t.value)
    titles, texts, techs, needs = [], [], [], []
    for p in u.projects:
        titles.append(p.title)
        ptech = [t.value for t in p.technologies]
        techs += ptech
        texts.append(f"{p.title}. {p.description} {' '.join(ptech)}")
        if p.looking_for_teammates:
            needs += [s.value for s in p.required_skills]
    return PView(user=u, tags=tags, project_text=" ".join(texts), project_titles=titles,
                 project_techs=techs, needs=needs)


def join(vals: list[str]) -> str:
    return ", ".join(vals)
