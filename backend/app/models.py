from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    first_name: Mapped[str] = mapped_column(String(60))
    last_name: Mapped[str] = mapped_column(String(60))
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(100))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

    profile: Mapped["Profile"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    tags: Mapped[list["ProfileTag"]] = relationship(cascade="all, delete-orphan")
    projects: Mapped[list["Project"]] = relationship(back_populates="user", cascade="all, delete-orphan",
                                                     order_by="Project.id")


class Profile(Base):
    __tablename__ = "profiles"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    faculty: Mapped[str | None] = mapped_column(String(120))
    department: Mapped[str | None] = mapped_column(String(120))
    grade: Mapped[int | None] = mapped_column(Integer)
    about: Mapped[str | None] = mapped_column(Text)
    career_goals: Mapped[str | None] = mapped_column(Text)
    github_url: Mapped[str | None] = mapped_column(String(200))
    linkedin_url: Mapped[str | None] = mapped_column(String(200))
    contact_visible: Mapped[bool] = mapped_column(Boolean, default=True)
    profile_visible: Mapped[bool] = mapped_column(Boolean, default=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now, onupdate=now)
    user: Mapped[User] = relationship(back_populates="profile")


class ProfileTag(Base):
    __tablename__ = "profile_tags"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    tag_type: Mapped[str] = mapped_column(String(20))
    value: Mapped[str] = mapped_column(String(60))


class Project(Base):
    __tablename__ = "projects"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="idea")
    url: Mapped[str | None] = mapped_column(String(200))
    looking_for_teammates: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=now, onupdate=now)
    user: Mapped[User] = relationship(back_populates="projects")
    technologies: Mapped[list["ProjectTechnology"]] = relationship(cascade="all, delete-orphan")
    required_skills: Mapped[list["ProjectSkill"]] = relationship(cascade="all, delete-orphan")


class ProjectTechnology(Base):
    __tablename__ = "project_technologies"
    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)
    value: Mapped[str] = mapped_column(String(60))


class ProjectSkill(Base):
    __tablename__ = "project_required_skills"
    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id"), index=True)
    value: Mapped[str] = mapped_column(String(60))


class Email(Base):
    __tablename__ = "emails"
    id: Mapped[int] = mapped_column(primary_key=True)
    subject: Mapped[str] = mapped_column(String(200))
    sender: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    received_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    analysis_status: Mapped[str] = mapped_column(String(20), default="pending")
    sample_id: Mapped[str | None] = mapped_column(String(40))


class Announcement(Base):
    __tablename__ = "announcements"
    id: Mapped[int] = mapped_column(primary_key=True)
    email_id: Mapped[int] = mapped_column(ForeignKey("emails.id"), unique=True)
    title: Mapped[str] = mapped_column(String(200))
    summary: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(60))
    sender: Mapped[str | None] = mapped_column(String(200))
    event_date: Mapped[str | None] = mapped_column(String(10))
    event_time: Mapped[str | None] = mapped_column(String(5))
    location: Mapped[str | None] = mapped_column(String(200))
    deadline: Mapped[str | None] = mapped_column(String(10))
    target_audience: Mapped[str | None] = mapped_column(String(200))
    requirements: Mapped[str | None] = mapped_column(Text)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    application_url: Mapped[str | None] = mapped_column(String(300))
    eligible_grades: Mapped[list | None] = mapped_column(JSON)
    eligible_units: Mapped[list | None] = mapped_column(JSON)
    duplicate_of: Mapped[int | None] = mapped_column(Integer)
    analysis_method: Mapped[str] = mapped_column(String(120))
    analysis_ms: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    email: Mapped[Email] = relationship()


class SavedAnnouncement(Base):
    __tablename__ = "saved_announcements"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    announcement_id: Mapped[int] = mapped_column(ForeignKey("announcements.id"), primary_key=True)
    saved_at: Mapped[datetime] = mapped_column(DateTime, default=now)


class AnnouncementRead(Base):
    __tablename__ = "announcement_reads"
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    announcement_id: Mapped[int] = mapped_column(ForeignKey("announcements.id"), primary_key=True)
    read_at: Mapped[datetime] = mapped_column(DateTime, default=now)
