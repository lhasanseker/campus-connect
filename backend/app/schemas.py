from typing import Literal

from pydantic import BaseModel, Field, field_validator


def _clean_list(v):
    if v is None:
        return v
    out, seen = [], set()
    for x in v:
        x = str(x).strip()[:50]
        if x and x.lower() not in seen:
            seen.add(x.lower())
            out.append(x)
    return out[:30]


def _url(v):
    if v in (None, ""):
        return None
    v = v.strip()
    if not v.startswith(("http://", "https://")):
        raise ValueError("Bağlantı http:// veya https:// ile başlamalı")
    return v[:200]


class RegisterIn(BaseModel):
    first_name: str = Field(min_length=1, max_length=60)
    last_name: str = Field(min_length=1, max_length=60)
    email: str = Field(max_length=120)
    password: str = Field(min_length=8, max_length=128)
    password_confirm: str
    consent: bool


class LoginIn(BaseModel):
    email: str
    password: str


class ProfileIn(BaseModel):
    first_name: str | None = Field(None, min_length=1, max_length=60)
    last_name: str | None = Field(None, min_length=1, max_length=60)
    faculty: str | None = Field(None, max_length=120)
    department: str | None = Field(None, max_length=120)
    grade: int | None = Field(None, ge=1, le=6)
    about: str | None = Field(None, max_length=600)
    career_goals: str | None = Field(None, max_length=400)
    github_url: str | None = None
    linkedin_url: str | None = None
    contact_visible: bool | None = None
    profile_visible: bool | None = None
    interests: list[str] | None = None
    hobbies: list[str] | None = None
    skills: list[str] | None = None
    abilities: list[str] | None = None
    technologies: list[str] | None = None
    learning: list[str] | None = None
    opportunities: list[str] | None = None
    languages: list[str] | None = None
    collab: list[str] | None = None

    check_lists = field_validator("interests", "hobbies", "skills", "abilities", "technologies", "learning",
                             "opportunities", "languages", "collab")(_clean_list)
    check_urls = field_validator("github_url", "linkedin_url")(_url)


class ProjectIn(BaseModel):
    title: str = Field(min_length=3, max_length=100)
    description: str = Field("", max_length=1000)
    status: Literal["idea", "in_progress", "done"] = "idea"
    url: str | None = None
    looking_for_teammates: bool = False
    technologies: list[str] = []
    required_skills: list[str] = []
    check_lists = field_validator("technologies", "required_skills")(_clean_list)
    check_url = field_validator("url")(_url)


class ProjectPatch(BaseModel):
    title: str | None = Field(None, min_length=3, max_length=100)
    description: str | None = Field(None, max_length=1000)
    status: Literal["idea", "in_progress", "done"] | None = None
    url: str | None = None
    looking_for_teammates: bool | None = None
    technologies: list[str] | None = None
    required_skills: list[str] | None = None
    check_lists = field_validator("technologies", "required_skills")(_clean_list)
    check_url = field_validator("url")(_url)


class DemoEmailIn(BaseModel):
    subject: str | None = Field(None, max_length=200)
    sender: str | None = Field(None, max_length=200)
    body: str | None = Field(None, max_length=8000)
    sample_id: str | None = None
