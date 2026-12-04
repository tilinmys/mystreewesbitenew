"""Request and response models: the API contract.

Field names follow the website's own types so the site uses responses without
remapping:

  - Doctors use the snake_case row shape of the Supabase `doctors` table
    (validated on the site by src/lib/doctors-repository.ts).
  - Care packages and FAQ topics use the camelCase names of `CarePackage`
    (src/lib/packages.ts) and `FaqTopic` (src/lib/faq-hub.ts).

Every write is validated here; unknown fields are rejected (extra="forbid") so
a typo in the admin dashboard fails loudly instead of being silently dropped.
"""

from __future__ import annotations

import re
from datetime import date, datetime, timedelta, timezone
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator, model_validator
from pydantic.alias_generators import to_camel

Slug = Annotated[
    str, StringConstraints(strip_whitespace=True, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=120)
]
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]

# Must match SPECIALTIES in src/lib/doctors.ts: the /doctors filter row only
# knows these, so a clinician with any other value could never be reached.
Specialty = Literal[
    "Obstetrics",
    "Gynaecology",
    "Fertility",
    "Pelvic Health",
    "Nutrition",
    "Dermatology",
    "Mental Health",
    "Yoga Therapy",
    "Radiology",
    "Internal Medicine",
    "Andrology",
]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)


class Camel(BaseModel):
    model_config = ConfigDict(
        extra="forbid", from_attributes=True, alias_generator=to_camel, populate_by_name=True
    )


# ---------------------------------------------------------------- doctors


class DoctorBase(Strict):
    sort_order: int = 0
    published: bool = True
    category: Text
    name: Text
    title: Text
    specialty: Specialty
    image: Text
    bio: Text
    background: str | None = None
    credentials: list[Text] = Field(min_length=1)
    languages: list[Text] | None = None
    experience: list[Text] | None = None
    action_label: str | None = None
    booking_url: str | None = None
    founder: bool = False
    practises_elsewhere: bool = False


class DoctorIn(DoctorBase):
    """PUT /v1/admin/doctors/{slug}: the slug comes from the path."""


class DoctorCreate(DoctorBase):
    slug: Slug


class DoctorOut(DoctorBase):
    slug: str
    updated_at: datetime | None = None


# ---------------------------------------------------------- care packages


class PackageImage(Camel):
    src: Text
    width: int = Field(gt=0)
    height: int = Field(gt=0)


class PackageItem(Camel):
    name: Text
    detail: str | None = None
    points: list[Text] | None = None


class TitleText(Camel):
    title: Text
    text: Text


class QA(Camel):
    question: Text
    answer: Text


class Fact(Camel):
    term: Text
    value: Text


class Stat(Camel):
    figure: Text
    label: Text


class Procedure(Camel):
    name: Text
    alternate_name: list[Text] | None = None
    how_performed: str | None = None


class AboutRef(Camel):
    type: Text
    name: Text


class PackageSchema(Camel):
    service_type: Text
    procedure: Procedure | None = None
    about: list[AboutRef] | None = None


class CarePackageContent(Camel):
    """Everything a /packages/[slug] page renders (CarePackage minus slug)."""

    name: Text
    tagline: Text
    meta_title: Text
    meta_description: Text
    lead_strong: Text
    lead: Text
    chips: list[Text]
    # Kept for the clinic's records and the booking system. The website does
    # not display prices (clinic policy), so changing this changes no page.
    price: int = Field(ge=0)
    price_display: str
    price_note: str
    price_for: str
    items_label: Text
    items: list[PackageItem]
    steps: list[TitleText]
    suits_label: Text
    suits: list[TitleText]
    terms: list[Text]
    notices: list[Text] | None = None
    glance_heading: Text
    glance_lead: Text
    facts: list[Fact]
    why_heading: Text
    stats: list[Stat]
    faq_heading: Text
    faqs: list[QA]
    closing: Text
    image: PackageImage
    image_alt: Text
    glance_image: PackageImage
    # "schema" shadows a BaseModel attribute, so the Python name differs.
    schema_: PackageSchema = Field(alias="schema")
    updated: Text
    updated_display: Text


class CarePackageIn(CarePackageContent):
    sort_order: int = 0
    published: bool = True


class CarePackageCreate(CarePackageIn):
    slug: Slug


class CarePackageOut(CarePackageIn):
    slug: str
    updated_at: datetime | None = None


# --------------------------------------------------------------------- FAQs


class FaqEntryModel(Camel):
    question: Text
    answer: Text


class FaqTopicIn(Camel):
    label: Text
    sort_order: int = 0
    entries: list[FaqEntryModel]


class FaqTopicCreate(FaqTopicIn):
    id: Slug


class FaqTopicOut(FaqTopicIn):
    id: str
    updated_at: datetime | None = None


# ------------------------------------------------------------------ shared


class OrderIn(Strict):
    """New display order: every key, first to last."""

    order: list[str] = Field(min_length=1)


class Health(Strict):
    status: Literal["ok"]
    database: Literal["ok"]
    version: str


# ---------------------------------------------------------- package bookings

BookingFor = Literal["self", "someone_else"]
ContactMethod = Literal["call", "whatsapp"]
PreferredTime = Literal["morning", "afternoon", "evening", "any"]
BookingStatus = Literal["new", "contacted", "confirmed", "cancelled", "completed"]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)]

_PHONE_DIGITS = re.compile(r"\D+")
_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def clinic_today() -> date:
    """Today in the clinic's time zone (IST), whatever the server's zone."""
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).date()


class PackageBookingCreate(Camel):
    """POST /v1/package-bookings: what the website's booking form sends."""

    idempotency_key: Annotated[str, StringConstraints(min_length=8, max_length=64)]
    package_slug: Slug
    booking_for: BookingFor
    patient_name: Name
    patient_age: int | None = Field(default=None, ge=1, le=110)
    contact_name: Name | None = None
    phone: str
    email: str | None = None
    contact_method: ContactMethod
    preferred_date: date | None = None
    preferred_time: PreferredTime
    visited_before: bool | None = None
    notes: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)] | None = None
    consent: bool
    consent_text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=600)]

    @field_validator("phone")
    @classmethod
    def _indian_mobile(cls, value: str) -> str:
        """Accept 98765 43210, +91 98765-43210, 09876543210; store +919876543210."""
        digits = _PHONE_DIGITS.sub("", value)
        if len(digits) == 12 and digits.startswith("91"):
            digits = digits[2:]
        elif len(digits) == 11 and digits.startswith("0"):
            digits = digits[1:]
        if len(digits) != 10 or digits[0] not in "6789":
            raise ValueError("enter a 10-digit Indian mobile number")
        return f"+91{digits}"

    @field_validator("email")
    @classmethod
    def _email(cls, value: str | None) -> str | None:
        if value is None or not value.strip():
            return None
        value = value.strip()
        if len(value) > 254 or not _EMAIL.match(value):
            raise ValueError("enter a valid email address")
        return value.lower()

    @field_validator("notes", "contact_name")
    @classmethod
    def _blank_to_none(cls, value: str | None) -> str | None:
        return value or None

    @field_validator("preferred_date")
    @classmethod
    def _clinic_day(cls, value: date | None) -> date | None:
        if value is None:
            return None
        today = clinic_today()
        if value < today or value > today + timedelta(days=120):
            raise ValueError("choose a day within the next four months")
        if value.weekday() == 6:
            raise ValueError("the clinic is closed on Sundays")
        return value

    @model_validator(mode="after")
    def _rules(self) -> PackageBookingCreate:
        if not self.consent:
            raise ValueError("consent is required to send a booking request")
        if self.booking_for == "someone_else" and not self.contact_name:
            raise ValueError("contactName is required when booking for someone else")
        if self.booking_for == "self":
            self.contact_name = None
        return self


class PackageBookingReceipt(Camel):
    """What the public endpoint returns: no personal data echoed back."""

    reference: str
    status: BookingStatus
    created_at: datetime


class PackageBookingOut(Camel):
    """Admin view of a request."""

    id: int
    reference: str
    package_slug: str
    package_name: str
    booking_for: BookingFor
    patient_name: str
    patient_age: int | None
    contact_name: str | None
    phone: str
    email: str | None
    contact_method: ContactMethod
    preferred_date: date | None
    preferred_time: PreferredTime
    visited_before: bool | None
    notes: str | None
    consent_text: str
    consented_at: datetime
    status: BookingStatus
    admin_note: str | None
    source: str
    created_at: datetime
    updated_at: datetime


class PackageBookingPage(Camel):
    items: list[PackageBookingOut]
    # Pass as ?before= for the next (older) page; null on the last page.
    next_cursor: int | None


class PackageBookingUpdate(Camel):
    """PATCH: change only what is sent."""

    status: BookingStatus | None = None
    admin_note: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] | None = None
