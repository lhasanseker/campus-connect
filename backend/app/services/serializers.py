from datetime import date

from ..ai.profile_text import TAG_FIELDS
from ..models import Announcement, Project, User


def project_dict(p: Project) -> dict:
    return {
        "id": p.id, "user_id": p.user_id, "title": p.title, "description": p.description, "status": p.status,
        "url": None if p.status == "idea" else p.url, "looking_for_teammates": p.looking_for_teammates,
        "technologies": [t.value for t in p.technologies], "required_skills": [s.value for s in p.required_skills],
        "created_at": p.created_at.isoformat(), "updated_at": p.updated_at.isoformat(),
    }


def is_completed(u: User) -> bool:
    p = u.profile
    return bool(p and u.first_name and u.last_name and p.faculty and p.department and p.grade is not None)


def profile_dict(u: User, viewer_id: int) -> dict:
    p = u.profile
    own = viewer_id == u.id
    d = {
        "user_id": u.id, "first_name": u.first_name, "last_name": u.last_name,
        "email": u.email if (own or (p and p.contact_visible)) else None,
        "faculty": p.faculty if p else None, "department": p.department if p else None,
        "grade": p.grade if p else None, "about": p.about if p else None,
        "career_goals": p.career_goals if p else None,
        "linkedin_url": p.linkedin_url if p else None,
        "contact_visible": p.contact_visible if p else True, "profile_visible": p.profile_visible if p else True,
        "completed": is_completed(u),
    }
    for f in TAG_FIELDS:
        d[f] = []
    rev = {v: k for k, v in TAG_FIELDS.items()}
    for t in u.tags:
        if t.tag_type in rev:
            d[rev[t.tag_type]].append(t.value)
    d["projects"] = [project_dict(pr) for pr in u.projects]
    return d


def student_card(u: User, match: dict | None, matches: list[dict]) -> dict:
    """Sade kart: yalnızca mevcut kullanıcıyla (öneri) veya sorguyla (arama) eşleşen alanlar (Ek B-10)."""
    d = profile_dict(u, -1)
    return {
        "user_id": u.id, "first_name": u.first_name, "last_name": u.last_name,
        "faculty": d["faculty"], "department": d["department"], "grade": d["grade"],
        "email": d["email"], "matches": matches, "match": match,
    }


def deadline_status(a: Announcement) -> str:
    if not a.deadline:
        return "none"
    try:
        days = (date.fromisoformat(a.deadline) - date.today()).days
    except ValueError:
        return "none"
    if days < 0:
        return "passed"
    return "soon" if days <= 7 else "open"


def announcement_dict(a: Announcement, is_read: bool, is_saved: bool, match: dict | None, detail=False) -> dict:
    d = {
        "id": a.id, "email_id": a.email_id, "title": a.title, "summary": a.summary, "category": a.category,
        "sender": a.sender, "event_date": a.event_date, "event_time": a.event_time, "location": a.location,
        "deadline": a.deadline, "target_audience": a.target_audience, "requirements": a.requirements,
        "tags": a.tags or [], "application_url": a.application_url,
        "received_at": a.email.received_at.isoformat() if a.email else a.created_at.isoformat(),
        "is_read": is_read, "is_saved": is_saved, "deadline_status": deadline_status(a),
        "duplicate_of": a.duplicate_of,
        "match": ({k: v for k, v in match.items() if k != "personalized"} if match else None),
    }
    if detail:
        d.update({"original_content": a.email.body if a.email else "", "original_subject": a.email.subject if a.email else "",
                  "analysis_method": a.analysis_method, "analysis_ms": a.analysis_ms})
    return d
