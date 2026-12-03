import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Globe,
  HeartHandshake,
  ImagePlus,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/layout/Navbar";
import { apiGet, apiRequest, apiUpload, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/complete-profile")({
  validateSearch: (search: Record<string, unknown>): { mode?: "edit" } =>
    search.mode === "edit" ? { mode: "edit" } : {},
  component: CompleteProfilePage,
});

const STEPS = [
  {
    label: "Photo & Gallery",
    subtitle: "Add your best portraits to stand out",
    icon: Camera,
  },
  {
    label: "About Me",
    subtitle: "Share your personality & values",
    icon: User,
  },
  {
    label: "Basic Info",
    subtitle: "Your age, height & lifestyle details",
    icon: ClipboardList,
  },
  {
    label: "Religion & Tongue",
    subtitle: "Cultural & spiritual background",
    icon: Globe,
  },
  {
    label: "Career & Location",
    subtitle: "Education, profession & city",
    icon: Briefcase,
  },
  {
    label: "Family Details",
    subtitle: "Your family values & background",
    icon: Users,
  },
  {
    label: "Partner Prefs",
    subtitle: "Who you are looking to marry",
    icon: HeartHandshake,
  },
];

const ABOUT_ME_TEMPLATES = [
  {
    label: "Family & Values",
    text: "I am a caring, family-oriented person who values honesty, mutual respect, and strong cultural roots. I enjoy spending quality time with family, traveling, and maintaining a healthy work-life balance. Looking for a supportive and understanding life partner.",
  },
  {
    label: "Career & Lifestyle",
    text: "I am an ambitious and grounded individual focused on personal and professional growth while staying connected to family values. I love music, exploring new places, and meaningful conversations. Seeking an educated, kind-hearted partner to build a happy future together.",
  },
  {
    label: "Simple & Traditional",
    text: "I am a simple, respectful, and positive person who believes in traditional family values with a modern outlook. I appreciate simplicity, kindness, and loyalty, and I am looking for a genuine partner who values togetherness.",
  },
];

function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

function CompleteProfilePage() {
  const navigate = useNavigate();
  const { mode } = useSearch({ from: "/complete-profile" });
  const isEditMode = mode === "edit";
  const qc = useQueryClient();
  const token = getAuthToken();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const { data } = useQuery({
    queryKey: ["my-profile", token],
    queryFn: () => apiRequest<{ data?: any }>("/profile", { token }),
    enabled: Boolean(token),
  });

  const p = data?.data ?? data ?? {};

  const isPremium = Boolean(p.premium || p.is_premium);
  const galleryLimit = isPremium ? 5 : 2;

  const [photo, setPhoto] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [dob, setDob] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("Never Married");
  const [height, setHeight] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [skinColour, setSkinColour] = useState("");
  const [smoking, setSmoking] = useState("no");
  const [drinking, setDrinking] = useState("no");
  const [disability, setDisability] = useState("no");
  const [religion, setReligion] = useState("");
  const [community, setCommunity] = useState("");
  const [motherTongue, setMotherTongue] = useState("Tamil");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [education, setEducation] = useState("");
  const [profession, setProfession] = useState("");
  const [income, setIncome] = useState("");
  const [father, setFather] = useState("");
  const [mother, setMother] = useState("");
  const [siblings, setSiblings] = useState("");
  const [familyStatus, setFamilyStatus] = useState("Middle Class");
  const [prefAge, setPrefAge] = useState("24 - 30");
  const [prefHeight, setPrefHeight] = useState("");
  const [prefReligion, setPrefReligion] = useState("Any");
  const [prefEducation, setPrefEducation] = useState("Any");
  const [prefLocation, setPrefLocation] = useState("Tamil Nadu");

  useEffect(() => {
    if (!p || !p.name) return;
    if (p.photo) setPhoto(p.photo);
    if (p.gallery) setGallery(p.gallery);
    setName(p.name || "");
    setBio(p.bio || "");
    setDob(p.dob || "");
    setMaritalStatus(p.maritalStatus || "Never Married");
    setHeight(p.height || "");
    setBloodGroup(p.blood_group || "");
    setSkinColour(p.skinColour || "");
    setSmoking(p.smoking_status || "no");
    setDrinking(p.drinking_status || "no");
    setDisability(p.disability || "no");
    setReligion(p.religion || "");
    setCommunity(p.community || "");
    setMotherTongue(p.motherTongue || "Tamil");
    setState(p.state || "");
    setCity(p.city || "");
    setEducation(p.education || "");
    setProfession(p.profession || "");
    setIncome(p.income || "");
    if (p.family) {
      setFather(p.family.father || "");
      setMother(p.family.mother || "");
      setSiblings(p.family.siblings || "");
      setFamilyStatus(p.family.familyStatus || "Middle Class");
    }
    if (p.partnerPrefs) {
      setPrefAge(p.partnerPrefs.ageRange || "24 - 30");
      setPrefHeight(p.partnerPrefs.heightRange || "");
      setPrefReligion(p.partnerPrefs.religion || "Any");
      setPrefEducation(p.partnerPrefs.education || "Any");
      setPrefLocation(p.partnerPrefs.location || "Tamil Nadu");
    }
  }, [p?.userId]);

  const { data: religionsList = [] } = useQuery({
    queryKey: ["profile-religions"],
    queryFn: () => apiGet<{ id: number; name: string }[]>("/reference/religions"),
  });
  const selectedReligionId = religionsList.find((r) => r.name === religion)?.id;

  const { data: castesList = [] } = useQuery({
    queryKey: ["profile-castes", selectedReligionId ?? religion],
    queryFn: () =>
      apiGet<{ id: number; name: string }[]>(
        "/reference/castes",
        selectedReligionId
          ? { religion_id: selectedReligionId }
          : religion
          ? { religion }
          : undefined,
      ),
    enabled: Boolean(selectedReligionId || religion),
  });

  const { data: statesList = [] } = useQuery({
    queryKey: ["profile-states"],
    queryFn: () => apiGet<{ id: number; name: string }[]>("/reference/states"),
  });
  const selectedStateId = statesList.find((s) => s.name === state)?.id;

  const { data: citiesList = [] } = useQuery({
    queryKey: ["profile-cities", selectedStateId ?? state],
    queryFn: () =>
      apiGet<{ id: number; name: string }[]>(
        "/reference/cities",
        selectedStateId
          ? { state_id: selectedStateId }
          : state
          ? { state }
          : undefined,
      ),
    enabled: Boolean(selectedStateId || state),
  });

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF3EA] p-4 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#4A000E]">Sign In Required</h1>
        <Link
          to="/login"
          className="mt-4 rounded-full bg-[#740018] px-7 py-2.5 font-ui text-sm font-semibold text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const uploadMainPhoto = async (file: File) => {
    const fd = new FormData();
    fd.append("photo", file);
    try {
      const res = await apiUpload<{ url?: string; photo?: string }>("/profile/photo", fd, token);
      setPhoto(res.url || res.photo || null);
      setFormError(null);
      qc.invalidateQueries({ queryKey: ["my-profile"] });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not upload photo.");
    }
  };

  const uploadGalleryPhoto = async (file: File) => {
    if (gallery.length >= galleryLimit) {
      setFormError(`Your plan allows up to ${galleryLimit} gallery photos.`);
      return;
    }
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await apiUpload<{ url?: string; image?: string; gallery?: string[] }>(
        "/profile/gallery",
        fd,
        token,
      );
      const added = res.image || res.url;
      if (res.gallery) setGallery(res.gallery);
      else if (added) setGallery((g) => [...g, added]);
      setFormError(null);
      qc.invalidateQueries({ queryKey: ["my-profile"] });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not upload gallery photo.");
    }
  };

  const validateCurrentStep = (currentStep: number): string | null => {
    if (currentStep === 0) {
      if (!photo) return "Please upload a profile photo before continuing.";
    } else if (currentStep === 1) {
      if (!name.trim()) return "Full Name is required.";
      if (!bio.trim()) return "About Me is required.";
    } else if (currentStep === 2) {
      if (!dob.trim()) return "Date of Birth is required.";
      if (!maritalStatus.trim()) return "Marital Status is required.";
      if (!height.trim()) return "Height is required.";
      if (!bloodGroup.trim()) return "Blood Group is required.";
      if (!smoking.trim()) return "Smoking status is required.";
      if (!drinking.trim()) return "Drinking status is required.";
    } else if (currentStep === 3) {
      if (!religion.trim()) return "Religion is required.";
      if (!community.trim()) return "Community / Caste is required.";
      if (!motherTongue.trim()) return "Mother Tongue is required.";
    } else if (currentStep === 4) {
      if (!state.trim()) return "State is required.";
      if (!city.trim()) return "City is required.";
      if (!education.trim()) return "Education is required.";
      if (!profession.trim()) return "Profession is required.";
    } else if (currentStep === 5) {
      if (!familyStatus.trim()) return "Family Status is required.";
    } else if (currentStep === 6) {
      if (!prefAge.trim()) return "Preferred Age Range is required.";
      if (!prefReligion.trim()) return "Preferred Religion is required.";
      if (!prefLocation.trim()) return "Preferred Location is required.";
    }
    return null;
  };

  const saveStep = async (finish = false) => {
    const validationError = validateCurrentStep(step);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError(null);
    setSaving(true);
    setStatusMsg(null);
    try {
      await apiRequest("/profile", {
        method: "PUT",
        token,
        body: {
          name: name || undefined,
          bio: bio || undefined,
          dob: dob || undefined,
          marital_status: maritalStatus,
          height: height || undefined,
          blood_group: bloodGroup || undefined,
          skin_colour: skinColour || undefined,
          smoking_status: smoking,
          drinking_status: drinking,
          disability,
          religion,
          community: community || undefined,
          mother_tongue: motherTongue,
          state,
          city: city || undefined,
          education: education || undefined,
          profession: profession || undefined,
          income: income || undefined,
          family: { father, mother, siblings, family_status: familyStatus },
          partner_prefs: {
            age_range: prefAge,
            height_range: prefHeight,
            religion: prefReligion,
            education: prefEducation,
            location: prefLocation,
          },
        },
      });
      await apiRequest("/profile/onboarding-step", {
        method: "PUT",
        token,
        body: { step: step + 1 },
      }).catch(() => {});

      qc.invalidateQueries({ queryKey: ["my-profile"] });
      qc.invalidateQueries({ queryKey: ["member-dashboard"] });

      if (finish) {
        navigate({
          to: "/dashboard",
          search: isEditMode ? ({ tab: "profile" } as any) : undefined,
        });
      } else {
        setStatusMsg("Saved!");
        setStep((s) => Math.min(STEPS.length - 1, s + 1));
      }
    } finally {
      setSaving(false);
    }
  };

  const StepIcon = STEPS[step].icon;
  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#740018_45%,#8B001D_100%)] text-[#F5EBDD]">
      {/* Hero background art */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
      />

      {/* Header */}
      <header className="relative z-20 border-b border-white/15 bg-[#3B000B]/60 px-4 py-4 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            to="/dashboard"
            search={isEditMode ? ({ tab: "profile" } as any) : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 font-ui text-xs font-semibold text-[#F5EBDD] hover:border-[#F89F4D] hover:text-[#F89F4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <LogoMark className="h-7 w-auto" />
            <span className="font-heading text-lg font-bold text-[#F6DFC4]">
              {isEditMode ? "Edit Profile" : "Complete Profile"}
            </span>
          </div>
          <span className="rounded-full bg-[#F89F4D]/20 px-3 py-1 font-ui text-xs font-semibold text-[#F89F4D]">
            Step {step + 1} / {STEPS.length}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl p-4 sm:p-8">
        {/* Progress bar */}
        <div className="mb-6 rounded-2xl border border-white/15 bg-[#3B000B]/55 p-3.5 backdrop-blur-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="font-ui text-[#F6DFC4]">
              {step + 1}. {STEPS[step].label}
            </span>
            <span className="font-ui text-[#F89F4D]">
              Step {step + 1} / {STEPS.length} • {progressPct}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#F89F4D_0%,#FFD199_100%)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#E5C9A8]/50 bg-[#FAF3EA] text-[#2D090F] shadow-2xl lg:grid lg:grid-cols-12">
          {/* Left SVG Icon Step Visual Panel */}
          <div className="relative flex flex-col items-center justify-center bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] p-6 text-center text-[#F5EBDD] lg:col-span-4">
            <div className="relative flex h-40 w-40 items-center justify-center rounded-2xl border border-[#F89F4D]/45 bg-[radial-gradient(circle_at_top,#6E0017_0%,#3B000B_80%)] shadow-[0_12px_36px_rgba(0,0,0,0.45)] sm:h-48 sm:w-48">
              <StepIcon className="h-20 w-20 text-[#F89F4D]" strokeWidth={1.5} />
            </div>
            <p className="mt-4 font-ui text-[10px] font-semibold uppercase tracking-[0.25em] text-[#F89F4D]">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#F6DFC4]">
              {STEPS[step].label}
            </h2>
            <p className="mt-1 font-body text-xs text-[#F5EBDD]/80">
              {STEPS[step].subtitle}
            </p>
          </div>

          {/* Right Form Panel */}
          <div className="p-6 sm:p-8 lg:col-span-8">
            {statusMsg && <p className="mb-3 text-xs font-semibold text-green-700">{statusMsg}</p>}
            {formError && <p className="mb-3 text-xs font-semibold text-red-600">{formError}</p>}

          {step === 0 && (
            <div className="mt-5 space-y-5">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                {photo ? (
                  <img
                    src={resolveMedia(photo)}
                    alt="Profile"
                    className="h-28 w-28 rounded-2xl border border-[#D4A36A] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-[#D4A36A] bg-[#F3E5D5] text-[#740018]">
                    <User className="h-12 w-12" strokeWidth={1.5} />
                  </div>
                )}
                <div>
                  <input
                    ref={photoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && uploadMainPhoto(e.target.files[0])}
                  />
                  <button
                    type="button"
                    onClick={() => photoRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full bg-[#740018] px-5 py-2 font-ui text-xs font-semibold text-white"
                  >
                    <Camera className="h-4 w-4" />
                    Upload Profile Photo
                  </button>
                  <p
                    className={`mt-1.5 font-ui text-[10px] font-medium ${
                      photo ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {photo ? "Profile photo uploaded" : "Profile photo is required *"}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="font-ui text-xs font-semibold text-[#6E564C]">
                    Gallery Photos{" "}
                    <span className="font-normal text-[#8A7266]">
                      ({gallery.length}/{galleryLimit})
                    </span>
                  </p>
                  <input
                    ref={galleryRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && uploadGalleryPhoto(e.target.files[0])}
                  />
                  <button
                    type="button"
                    disabled={gallery.length >= galleryLimit}
                    onClick={() => galleryRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D4A36A] px-3 py-1 font-ui text-xs font-semibold text-[#740018] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Add Photo
                  </button>
                </div>
                <p className="mt-1 font-ui text-[10px] text-[#8A7266]">
                  {isPremium
                    ? "Premium: up to 6 photos in total."
                    : "Free plan: 1 profile photo + 2 gallery photos."}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {gallery.map((g, i) => (
                    <img
                      key={i}
                      src={resolveMedia(g)}
                      alt={`Gallery ${i + 1}`}
                      className="h-24 w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="mt-5 space-y-4">
              <Field label="Full Name" value={name} onChange={setName} required />
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6E564C]">
                  About Me <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  required
                  placeholder="Write about your personality, values, and expectations…"
                  className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm focus:border-[#F89F4D] focus:outline-none"
                />
                <div className="mt-2.5 rounded-xl border border-[#EAD8C7] bg-[#FDF9F4] p-3">
                  <p className="mb-2 flex items-center gap-1.5 font-ui text-[11px] font-semibold text-[#740018]">
                    <Sparkles className="h-3.5 w-3.5 text-[#F89F4D]" />
                    Tap to autofill template
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ABOUT_ME_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => setBio(tpl.text)}
                        className="rounded-full border border-[#D4A36A] bg-white px-3 py-1 font-ui text-[11px] font-semibold text-[#4A000E] transition-colors hover:border-[#740018] hover:bg-[#FAF3EA]"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Date of Birth" type="date" value={dob} onChange={setDob} required />
              <SelectField
                label="Marital Status"
                value={maritalStatus}
                onChange={setMaritalStatus}
                options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]}
                required
              />
              <Field label="Height (e.g. 5'6&quot;)" value={height} onChange={setHeight} required />
              <SelectField
                label="Blood Group"
                value={bloodGroup}
                onChange={setBloodGroup}
                options={["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
                required
              />
              <Field label="Skin Colour" value={skinColour} onChange={setSkinColour} />
              <SelectField label="Smoking" value={smoking} onChange={setSmoking} options={["no", "yes"]} required />
              <SelectField label="Drinking" value={drinking} onChange={setDrinking} options={["no", "yes"]} required />
              <SelectField label="Disability" value={disability} onChange={setDisability} options={["no", "yes"]} />
            </div>
          )}

          {step === 3 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SelectField
                label="Religion"
                value={religion}
                onChange={(val) => {
                  setReligion(val);
                  setCommunity("");
                }}
                options={[
                  "",
                  ...Array.from(
                    new Set([
                      ...religionsList.map((r) => r.name),
                      ...(religion ? [religion] : []),
                    ]),
                  ),
                ]}
                required
              />
              <SelectField
                label="Community / Caste"
                value={community}
                onChange={setCommunity}
                options={[
                  "",
                  ...Array.from(
                    new Set([
                      ...castesList.map((c) => c.name),
                      ...(community ? [community] : []),
                    ]),
                  ),
                ]}
                required
              />
              <Field label="Mother Tongue" value={motherTongue} onChange={setMotherTongue} required />
            </div>
          )}

          {step === 4 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SelectField
                label="State"
                value={state}
                onChange={(val) => {
                  setState(val);
                  setCity("");
                }}
                options={[
                  "",
                  ...Array.from(
                    new Set([
                      ...statesList.map((s) => s.name),
                      ...(state ? [state] : []),
                    ]),
                  ),
                ]}
                required
              />
              <SelectField
                label="City"
                value={city}
                onChange={setCity}
                options={[
                  "",
                  ...Array.from(
                    new Set([
                      ...citiesList.map((c) => c.name),
                      ...(city ? [city] : []),
                    ]),
                  ),
                ]}
                required
              />
              <Field label="Education" value={education} onChange={setEducation} required />
              <Field label="Profession" value={profession} onChange={setProfession} required />
              <Field label="Annual Income" value={income} onChange={setIncome} />
            </div>
          )}

          {step === 5 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Father's Occupation" value={father} onChange={setFather} />
              <Field label="Mother's Occupation" value={mother} onChange={setMother} />
              <Field label="Siblings" value={siblings} onChange={setSiblings} />
              <SelectField
                label="Family Status"
                value={familyStatus}
                onChange={setFamilyStatus}
                options={["Middle Class", "Upper Middle Class", "Rich", "Affluent"]}
                required
              />
            </div>
          )}

          {step === 6 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Preferred Age Range" value={prefAge} onChange={setPrefAge} required />
              <Field label="Preferred Height Range" value={prefHeight} onChange={setPrefHeight} />
              <Field label="Preferred Religion" value={prefReligion} onChange={setPrefReligion} required />
              <Field label="Preferred Education" value={prefEducation} onChange={setPrefEducation} />
              <Field label="Preferred Location" value={prefLocation} onChange={setPrefLocation} required />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="mt-7 flex items-center justify-between border-t border-[#EAD8C7] pt-5">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setFormError(null);
                setStatusMsg(null);
                setStep((s) => Math.max(0, s - 1));
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4A36A] px-5 py-2 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStep(false)}
                className="inline-flex items-center gap-1 rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
              >
                {saving ? "Saving…" : "Next"}
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStep(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F89F4D] px-6 py-2 font-ui text-xs font-semibold text-[#2D090F] shadow-md hover:bg-[#E5A952]"
              >
                <Check className="h-4 w-4" />
                {saving ? "Finishing…" : "Finish & Go to Dashboard"}
              </button>
            )}
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block font-ui text-xs font-semibold text-[#6E564C]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm focus:border-[#F89F4D] focus:outline-none"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
}) {
  return (
    <div>
      <label className="block font-ui text-xs font-semibold text-[#6E564C]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <select
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm focus:border-[#F89F4D] focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o || "Select"}
          </option>
        ))}
      </select>
    </div>
  );
}
