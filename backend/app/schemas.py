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

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints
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
