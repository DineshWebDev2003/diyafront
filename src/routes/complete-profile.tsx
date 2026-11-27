import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, Check, ChevronLeft, ChevronRight, ImagePlus, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/layout/Navbar";
import { apiRequest, apiUpload, resolveMedia } from "@/lib/api";

export const Route = createFileRoute("/complete-profile")({
  component: CompleteProfilePage,
});

const STEPS = [
  {
    label: "Photo & Gallery",
    subtitle: "Add your best portraits to stand out",
    image: "/step-1-photo.jpg",
  },
  {
    label: "About Me",
    subtitle: "Share your personality & values",
    image: "/step-2-about.jpg",
  },
  {
    label: "Basic Info",
    subtitle: "Your age, height & lifestyle details",
    image: "/hero-pair.png",
  },
  {
    label: "Religion & Tongue",
    subtitle: "Cultural & spiritual background",
    image: "/plan-motif.jpg",
  },
  {
    label: "Career & Location",
    subtitle: "Education, profession & city",
    image: "/1000329516.png",
  },
  {
    label: "Family Details",
    subtitle: "Your family values & background",
    image: "/1000329522.webp",
  },
  {
    label: "Partner Prefs",
    subtitle: "Who you are looking to marry",
    image: "/couple.png",
  },
];

function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

function CompleteProfilePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const token = getAuthToken();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const { data } = useQuery({
    queryKey: ["my-profile", token],
    queryFn: () => apiRequest<{ data?: any }>("/profile", { token }),
    enabled: Boolean(token),
  });

  const p = data?.data ?? data ?? {};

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
  const [religion, setReligion] = useState("Hindu");
  const [community, setCommunity] = useState("");
  const [motherTongue, setMotherTongue] = useState("Tamil");
  const [state, setState] = useState("Tamil Nadu");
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
    setReligion(p.religion || "Hindu");
    setCommunity(p.community || "");
    setMotherTongue(p.motherTongue || "Tamil");
    setState(p.state || "Tamil Nadu");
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
    const res = await apiUpload<{ url?: string; photo?: string }>("/profile/photo", fd, token);
    setPhoto(res.url || res.photo || null);
    qc.invalidateQueries({ queryKey: ["my-profile"] });
  };

  const uploadGalleryPhoto = async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await apiUpload<{ url?: string; gallery?: string[] }>("/profile/gallery", fd, token);
    if (res.gallery) setGallery(res.gallery);
    else if (res.url) setGallery((g) => [...g, res.url!]);
    qc.invalidateQueries({ queryKey: ["my-profile"] });
  };

  const saveStep = async (finish = false) => {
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
        navigate({ to: "/dashboard" });
      } else {
        setStatusMsg("Saved!");
        setStep((s) => Math.min(STEPS.length - 1, s + 1));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#4A000E_0%,#740018_45%,#8B001D_100%)] text-[#F5EBDD]">
      {/* Hero background art */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/hero-bg.svg?v=2')" }}
      />
      {/* Low-opacity kolam motifs */}
      <img
        aria-hidden
        src="/1000329516.png"
        alt=""
        className="pointer-events-none absolute -left-12 top-16 z-[1] h-52 w-52 select-none object-contain opacity-[0.08] sm:h-72 sm:w-72"
      />
      <img
        aria-hidden
        src="/1000329516.png"
        alt=""
        className="pointer-events-none absolute -right-14 top-1/3 z-[1] h-56 w-56 rotate-12 select-none object-contain opacity-[0.07] sm:h-80 sm:w-80"
      />
      {/* Temple silhouette bottom-left */}
      <img
        aria-hidden
        src="/1000329522.webp"
        alt=""
        className="pointer-events-none absolute bottom-0 left-0 z-[1] h-52 w-auto select-none object-contain opacity-25 mix-blend-luminosity [mask-image:linear-gradient(to_right,black_35%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,black_35%,transparent_100%)]"
      />

      {/* Header */}
      <header className="relative z-20 border-b border-white/15 bg-[#3B000B]/60 px-4 py-4 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 font-ui text-xs font-semibold text-[#F5EBDD] hover:border-[#F89F4D] hover:text-[#F89F4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <LogoMark className="h-7 w-auto" />
            <span className="font-heading text-lg font-bold text-[#F6DFC4]">
              Complete Profile
            </span>
          </div>
          <span className="rounded-full bg-[#F89F4D]/20 px-3 py-1 font-ui text-xs font-semibold text-[#F89F4D]">
            Step {step + 1} / {STEPS.length}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl p-4 sm:p-8">
        {/* Step pills */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {STEPS.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setStep(idx)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 font-ui text-xs font-semibold transition-colors ${
                step === idx
                  ? "bg-[#F89F4D] text-[#2D090F] shadow-md"
                  : idx < step
                  ? "bg-white/20 text-[#F6DFC4]"
                  : "border border-white/20 bg-black/20 text-[#F5EBDD]/75 hover:bg-white/10"
              }`}
            >
              {idx + 1}. {s.label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#E5C9A8]/50 bg-[#FAF3EA] text-[#2D090F] shadow-2xl lg:grid lg:grid-cols-12">
          {/* Left 3D Gold Step Visual Panel */}
          <div className="relative flex flex-col items-center justify-center bg-[linear-gradient(180deg,#4A000E_0%,#3B000B_100%)] p-6 text-center text-[#F5EBDD] lg:col-span-4">
            <div className="relative h-44 w-44 overflow-hidden rounded-2xl border border-[#F89F4D]/45 bg-[#4A000E] shadow-[0_12px_36px_rgba(0,0,0,0.45)] sm:h-52 sm:w-52">
              <img
                src={STEPS[step].image}
                alt={STEPS[step].label}
                className="h-full w-full object-cover"
              />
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

          {step === 0 && (
            <div className="mt-5 space-y-5">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <img
                  src={resolveMedia(photo) || "/avatar-female.png"}
                  alt="Profile"
                  className="h-28 w-28 rounded-2xl border border-[#D4A36A] object-cover object-top"
                />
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
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="font-ui text-xs font-semibold text-[#6E564C]">Gallery Photos</p>
                  <input
                    ref={galleryRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && uploadGalleryPhoto(e.target.files[0])}
                  />
                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D4A36A] px-3 py-1 font-ui text-xs font-semibold text-[#740018]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Add Photo
                  </button>
                </div>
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
              <Field label="Full Name" value={name} onChange={setName} />
              <div>
                <label className="block font-ui text-xs font-semibold text-[#6E564C]">About Me</label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write about your personality, values, and expectations…"
                  className="mt-1 w-full rounded-xl border border-[#DECBB8] bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Date of Birth" type="date" value={dob} onChange={setDob} />
              <SelectField
                label="Marital Status"
                value={maritalStatus}
                onChange={setMaritalStatus}
                options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]}
              />
              <Field label="Height (e.g. 5'6&quot;)" value={height} onChange={setHeight} />
              <SelectField
                label="Blood Group"
                value={bloodGroup}
                onChange={setBloodGroup}
                options={["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
              />
              <Field label="Complexion" value={skinColour} onChange={setSkinColour} />
              <SelectField label="Smoking" value={smoking} onChange={setSmoking} options={["no", "yes"]} />
              <SelectField label="Drinking" value={drinking} onChange={setDrinking} options={["no", "yes"]} />
              <SelectField label="Disability" value={disability} onChange={setDisability} options={["no", "yes"]} />
            </div>
          )}

          {step === 3 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Religion" value={religion} onChange={setReligion} />
              <Field label="Community / Caste" value={community} onChange={setCommunity} />
              <Field label="Mother Tongue" value={motherTongue} onChange={setMotherTongue} />
            </div>
          )}

          {step === 4 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="State" value={state} onChange={setState} />
              <Field label="City" value={city} onChange={setCity} />
              <Field label="Education" value={education} onChange={setEducation} />
              <Field label="Profession" value={profession} onChange={setProfession} />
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
              />
            </div>
          )}

          {step === 6 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Preferred Age Range" value={prefAge} onChange={setPrefAge} />
              <Field label="Preferred Height Range" value={prefHeight} onChange={setPrefHeight} />
              <Field label="Preferred Religion" value={prefReligion} onChange={setPrefReligion} />
              <Field label="Preferred Education" value={prefEducation} onChange={setPrefEducation} />
              <Field label="Preferred Location" value={prefLocation} onChange={setPrefLocation} />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="mt-7 flex items-center justify-between border-t border-[#EAD8C7] pt-5">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4A36A] px-5 py-2 font-ui text-xs font-semibold text-[#4A000E] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStep(false)}
                className="inline-flex items-center gap-1 rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
              >
                {saving ? "Saving…" : "Save & Next"}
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block font-ui text-xs font-semibold text-[#6E564C]">{label}</label>
      <input
        type={type}
        value={value}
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="block font-ui text-xs font-semibold text-[#6E564C]">{label}</label>
      <select
        value={value}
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
