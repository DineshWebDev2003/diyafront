import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileText,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  MessageCircle,
  MoreVertical,
  Music,
  Plane,
  ShieldCheck,
  Star,
  User,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/layout/Navbar";
import { apiGet, apiRequest, resolveMedia } from "@/lib/api";

type MemberDetail = {
  id: string;
  userId: number;
  name: string;
  gender?: string;
  age?: number | null;
  height?: string | null;
  religion?: string | null;
  community?: string | null;
  motherTongue?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  profession?: string | null;
  education?: string | null;
  income?: string | null;
  maritalStatus?: string | null;
  blood_group?: string | null;
  skinColour?: string | null;
  photo?: string | null;
  gallery?: string[];
  bio?: string | null;
  verified?: boolean;
  isSaved?: boolean;
  interestSent?: boolean;
  isUnlocked?: boolean;
  phone?: string | null;
  email?: string | null;
  family?: {
    father?: string | null;
    mother?: string | null;
    siblings?: string | null;
    familyType?: string | null;
    familyValues?: string | null;
    familyStatus?: string | null;
  } | null;
  partnerPrefs?: {
    ageRange?: string | null;
    heightRange?: string | null;
    religion?: string | null;
    community?: string | null;
    education?: string | null;
    profession?: string | null;
    location?: string | null;
  } | null;
};

export const Route = createFileRoute("/profiles_/$id")({
  component: ProfileDetailPage,
});

function ProfileDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [savedLocal, setSavedLocal] = useState<boolean | null>(null);
  const [interestedLocal, setInterestedLocal] = useState<boolean | null>(null);
  const [contactMsg, setContactMsg] = useState<string | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{ title: string; message: string } | null>(null);

  const authToken =
    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["member-detail", id, authToken],
    queryFn: () =>
      apiRequest<{ data: MemberDetail }>(`/members/${id}`, { token: authToken }),
  });

  const member = data?.data;

  const { data: contactCheck, refetch: refetchContactCheck } = useQuery({
    queryKey: ["contact-check", member?.userId, authToken],
    queryFn: () =>
      apiRequest<{ exists: boolean; status: string | null; can_view: boolean }>(
        `/contact-requests/check/${member!.userId}`,
        { token: authToken },
      ),
    enabled: Boolean(authToken && member?.userId),
  });
  const fallbackAvatar =
    member?.gender === "male" ? "/avatar-male.png" : "/avatar-female.png";

  const photos = member
    ? [member.photo, ...(member.gallery ?? [])]
        .map((p) => resolveMedia(p))
        .filter(Boolean)
    : [];
  const displayPhotos = photos.length > 0 ? photos : [fallbackAvatar];
  const currentPhoto = displayPhotos[photoIdx % displayPhotos.length];

  const prevPhoto = () =>
    setPhotoIdx((idx) => (idx - 1 + displayPhotos.length) % displayPhotos.length);
  const nextPhoto = () =>
    setPhotoIdx((idx) => (idx + 1) % displayPhotos.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || displayPhotos.length <= 1) return;
    const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 40) {
      if (diff > 0) prevPhoto();
      else nextPhoto();
    }
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft" && displayPhotos.length > 1) prevPhoto();
      else if (e.key === "ArrowRight" && displayPhotos.length > 1) nextPhoto();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, displayPhotos.length]);

  const isSaved = savedLocal ?? member?.isSaved ?? false;
  const isInterested = interestedLocal ?? member?.interestSent ?? false;

  const handleToggleSave = async () => {
    if (!authToken || !member) {
      navigate({ to: "/login" });
      return;
    }
    if (isSaved) {
      await apiRequest(`/saved/${member.userId}`, { method: "DELETE", token: authToken });
      setSavedLocal(false);
    } else {
      await apiRequest("/saved", {
        method: "POST",
        token: authToken,
        body: { saved_user_id: member.userId },
      });
      setSavedLocal(true);
    }
  };

  const handleSendInterest = async () => {
    if (!authToken || !member) {
      navigate({ to: "/login" });
      return;
    }
    if (isInterested) return;
    try {
      await apiRequest("/interests", {
        method: "POST",
        token: authToken,
        body: { receiver_id: member.userId },
      });
      setInterestedLocal(true);
    } catch (err: any) {
      const raw = String(err?.message || "");
      const cleanMsg = /model|sqlstate|exception/i.test(raw)
        ? "Upgrade to a Premium plan to send more interests and connect faster."
        : raw || "Upgrade to a Premium plan to send interests.";
      setUpgradeModal({
        title: "Upgrade to Premium",
        message: cleanMsg,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF3EA] text-[#2D090F]">
      <div className="min-h-screen w-full pb-12">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 border-b border-[#EAD8C7]/70 bg-[#FAF3EA]/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-3 py-3 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigate({ to: "/profiles" })}
            aria-label="Back to profiles"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#4A000E] transition-colors hover:bg-[#EFE2CF]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <Link to="/" className="flex items-center gap-2">
            <LogoMark className="h-7 w-auto" />
            <span className="flex flex-col leading-none">
              <span className="font-heading text-base font-bold text-[#740018]">
                Diya Matrimony
              </span>
              <span className="mt-0.5 font-ui text-[6px] font-semibold tracking-[0.26em] text-[#A47133]">
                MATCH · CONNECT · MARRY
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#4A000E] transition-colors hover:bg-[#EFE2CF]"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="More options"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#4A000E] transition-colors hover:bg-[#EFE2CF]"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
          </div>
        </header>

        {isLoading && (
          <div className="space-y-4 px-4 pt-2">
            <div className="aspect-[4/3.6] animate-pulse rounded-2xl bg-[#EAD8C7]" />
            <div className="h-20 animate-pulse rounded-2xl bg-[#EAD8C7]" />
            <div className="h-32 animate-pulse rounded-2xl bg-[#EAD8C7]" />
          </div>
        )}

        {error && (
          <div className="mx-4 mt-8 rounded-2xl border border-[#E5C9A8] bg-white p-8 text-center">
            <p className="font-body text-sm text-[#6E564C]">
              Could not load this profile from the backend API.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-full bg-[#740018] px-6 py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && member && (
          <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-10 lg:pt-6">
            {/* LEFT COLUMN on desktop (Photo + Summary + About Me) */}
            <div className="lg:col-span-5">
              {/* Hero Photo Carousel (swipeable + click for full-screen slider) */}
              <div className="px-3 sm:px-5 lg:px-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightboxOpen(true);
                    }
                  }}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  aria-label="Open full-screen photo slider"
                  className="group relative aspect-[4/3.6] cursor-zoom-in overflow-hidden rounded-2xl bg-[#4A000E] shadow-md select-none"
                >
                  <img
                    src={currentPhoto}
                    alt={member.name}
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {/* Expand icon */}
                  <span className="absolute left-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white opacity-85 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>

                  {/* Photo counter */}
                  <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-0.5 font-ui text-[11px] font-medium text-white backdrop-blur-xs">
                    {(photoIdx % displayPhotos.length) + 1} / {displayPhotos.length}
                  </span>

                  {/* Left / Right arrows */}
                  {displayPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          prevPhoto();
                        }}
                        aria-label="Previous photo"
                        className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          nextPhoto();
                        }}
                        aria-label="Next photo"
                        className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      {/* Slide dots */}
                      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-1 backdrop-blur-xs">
                        {displayPhotos.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPhotoIdx(idx);
                            }}
                            aria-label={`View photo ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all ${
                              idx === photoIdx % displayPhotos.length
                                ? "w-4 bg-[#F89F4D]"
                                : "w-1.5 bg-white/60 hover:bg-white"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}

                  {/* Verified Profile pill */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#3BA55C]">
                      <Check className="h-2.5 w-2.5 text-white" />
                    </span>
                    <span>{member.verified !== false ? "Verified Profile" : "Member Profile"}</span>
                    <ShieldCheck className="h-3.5 w-3.5 text-white/85" />
                  </div>
                </div>
              </div>

              {/* Profile Summary Header */}
              <div className="px-4 pt-4 sm:px-6 lg:px-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h1 className="font-heading text-2xl font-bold text-[#2D090F]">
                        {member.name}
                      </h1>
                      <BadgeCheck className="h-5 w-5 fill-[#E5A952] text-white" />
                    </div>
                    <p className="mt-0.5 font-ui text-xs font-semibold tracking-wide text-[#A47133]">
                      Profile ID: {member.id || `#${member.userId}`}
                    </p>
                    <p className="mt-0.5 font-body text-sm font-medium text-[#3A2B24]">
                      {[
                        member.age ? `${member.age} Years` : null,
                        member.height || null,
                        member.religion || null,
                      ]
                        .filter(Boolean)
                        .join("  •  ")}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-[#6E564C]">
                      {member.profession && (
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-[#846E65]" />
                          {member.profession}
                        </span>
                      )}
                      {member.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#846E65]" />
                          {member.city}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Save button with Bookmark icon */}
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-ui text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-[#740018] bg-[#740018] text-white"
                        : "border-[#D4A36A] bg-white/70 text-[#4A000E] hover:bg-[#EFE2CF]"
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
                    {isSaved ? "Saved" : "Save"}
                  </button>
                </div>

                {/* Chat Now & Interest / Interested Buttons */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!authToken) {
                        navigate({ to: "/login" });
                        return;
                      }
                      navigate({
                        to: "/dashboard",
                        search: {
                          tab: "messages",
                          chatWith: String(member.userId),
                          chatName: member.name,
                          chatPhoto: member.photo || "",
                        } as any,
                      });
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#740018] py-2.5 font-ui text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5C0013]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat Now
                  </button>
                  <button
                    type="button"
                    onClick={handleSendInterest}
                    className={`inline-flex items-center justify-center gap-2 rounded-full border py-2.5 font-ui text-sm font-semibold transition-colors ${
                      isInterested
                        ? "border-[#740018] bg-[#740018]/10 text-[#740018]"
                        : "border-[#740018]/35 bg-white/70 text-[#4A000E] hover:border-[#740018]"
                    }`}
                  >
                    {isInterested ? (
                      <>
                        <Check className="h-4 w-4" />
                        Interested
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4" />
                        Interest
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* About Me (only when real bio exists) */}
              {member.bio && (
                <div className="mt-4 px-3 sm:px-5 lg:px-0">
                  <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-[#740018]" />
                      <h2 className="border-b-2 border-[#740018]/70 pb-0.5 font-heading text-[15px] font-bold text-[#2D090F]">
                        About Me
                      </h2>
                    </div>
                    <p
                      className={`mt-2.5 font-body text-[13px] leading-relaxed text-[#4A3730] ${
                        bioExpanded ? "" : "line-clamp-3"
                      }`}
                    >
                      {member.bio}
                    </p>
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setBioExpanded((v) => !v)}
                        className="inline-flex items-center gap-1 font-ui text-[11px] font-semibold text-[#740018] hover:underline"
                      >
                        {bioExpanded ? "Read Less" : "Read More"}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            bioExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN on desktop (Real DB fields only) */}
            <div className="mt-3.5 space-y-3.5 px-3 sm:px-5 lg:col-span-7 lg:mt-0 lg:px-0">
              {/* Basic Details */}
              <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#740018]" />
                  <h2 className="font-heading text-[15px] font-bold text-[#2D090F]">
                    Basic Details
                  </h2>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                  {member.religion && <DetailRow label="Religion" value={member.religion} />}
                  {member.profession && <DetailRow label="Occupation" value={member.profession} />}
                  {member.community && <DetailRow label="Community" value={member.community} />}
                  {member.income && <DetailRow label="Annual Income" value={member.income} />}
                  {member.education && <DetailRow label="Education" value={member.education} />}
                  {(member.city || member.state) && (
                    <DetailRow
                      label="Location"
                      value={[member.city, member.state].filter(Boolean).join(", ")}
                    />
                  )}
                  {member.motherTongue && (
                    <DetailRow label="Mother Tongue" value={member.motherTongue} />
                  )}
                  {member.maritalStatus && (
                    <DetailRow label="Marital Status" value={member.maritalStatus} />
                  )}
                  {member.height && <DetailRow label="Height" value={member.height} />}
                  {member.blood_group && (
                    <DetailRow label="Blood Group" value={member.blood_group} />
                  )}
                  {member.skinColour && (
                    <DetailRow label="Skin Colour" value={member.skinColour} />
                  )}
                </div>
              </div>

              {/* Family Details (when returned by backend API) */}
              {member.family && (
                <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-[#740018]" />
                    <h2 className="font-heading text-[15px] font-bold text-[#2D090F]">
                      Family Details
                    </h2>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                    {member.family.father && (
                      <DetailRow label="Father" value={member.family.father} />
                    )}
                    {member.family.mother && (
                      <DetailRow label="Mother" value={member.family.mother} />
                    )}
                    {member.family.siblings && (
                      <DetailRow label="Siblings" value={member.family.siblings} />
                    )}
                    {member.family.familyType && (
                      <DetailRow label="Family Type" value={member.family.familyType} />
                    )}
                    {member.family.familyStatus && (
                      <DetailRow label="Family Status" value={member.family.familyStatus} />
                    )}
                  </div>
                </div>
              )}

              {/* Preferences (only when partnerPrefs exists in DB) */}
              {member.partnerPrefs && (
                <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#740018]" />
                    <h2 className="font-heading text-[15px] font-bold text-[#2D090F]">
                      Preferences
                    </h2>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                    {member.partnerPrefs.ageRange && (
                      <DetailRow label="Age Range" value={member.partnerPrefs.ageRange} />
                    )}
                    {member.partnerPrefs.heightRange && (
                      <DetailRow label="Height Range" value={member.partnerPrefs.heightRange} />
                    )}
                    {member.partnerPrefs.location && (
                      <DetailRow label="Location" value={member.partnerPrefs.location} />
                    )}
                    {member.partnerPrefs.religion && (
                      <DetailRow label="Religion" value={member.partnerPrefs.religion} />
                    )}
                    {member.partnerPrefs.community && (
                      <DetailRow label="Community" value={member.partnerPrefs.community} />
                    )}
                    {member.partnerPrefs.education && (
                      <DetailRow label="Education" value={member.partnerPrefs.education} />
                    )}
                    {member.partnerPrefs.profession && (
                      <DetailRow label="Profession" value={member.partnerPrefs.profession} />
                    )}
                  </div>
                </div>
              )}

              {/* Contact Info: Hidden until opposite user accepts Request Contact View */}
              <div className="rounded-2xl border border-[#EAD8C7] bg-[#FDF9F4] p-4 shadow-xs sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-heading text-[15px] font-bold text-[#2D090F]">
                    <Lock className="h-4 w-4 text-[#740018]" />
                    Contact Information
                  </h2>
                  {!(contactCheck?.can_view || member.isUnlocked) && (
                    contactCheck?.status === "pending" ? (
                      <span className="rounded-full bg-[#F89F4D]/20 px-3 py-1 font-ui text-[11px] font-semibold text-[#740018]">
                        Request Sent (Pending Approval)
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!authToken) {
                            navigate({ to: "/login" });
                            return;
                          }
                          setContactMsg(null);
                          try {
                            await apiRequest("/contact-requests", {
                              method: "POST",
                              token: authToken,
                              body: { target_id: member.userId },
                            });
                            setContactMsg("Contact view request sent! Visible once accepted.");
                            refetchContactCheck();
                            qc.invalidateQueries({ queryKey: ["member-dashboard"] });
                          } catch (err: any) {
                            const raw = String(err?.message || "");
                            const cleanMsg = /model|sqlstate|exception/i.test(raw)
                              ? "You don't have enough contact view credits. Upgrade to Premium to request contact details."
                              : raw || "Insufficient contact view credits. Please upgrade to Premium.";
                            setUpgradeModal({
                              title: "Contact View Credits Required",
                              message: cleanMsg,
                            });
                          }
                        }}
                        className="rounded-full bg-[#740018] px-3.5 py-1.5 font-ui text-[11px] font-semibold text-white hover:bg-[#5C0013]"
                      >
                        Request Contact View
                      </button>
                    )
                  )}
                </div>

                {contactCheck?.can_view || member.isUnlocked ? (
                  <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                    <DetailRow label="Phone" value={member.phone} />
                    <DetailRow label="Email" value={member.email} />
                  </div>
                ) : (
                  <p className="mt-2.5 text-xs text-[#6E564C]">
                    Contact details are hidden for privacy. Send a contact view request — once accepted by {member.name}, phone and email will appear here.
                  </p>
                )}
                {contactMsg && <p className="mt-2 text-xs font-medium text-[#740018]">{contactMsg}</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Upgrade to Premium / Insufficient Credits Modal */}
      {upgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#E5C9A8] bg-[#FDF9F4] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F89F4D]/20 text-[#740018]">
              <Crown className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-heading text-lg font-bold text-[#4A000E]">
              {upgradeModal.title}
            </h3>
            <p className="mt-1.5 font-body text-xs text-[#6E564C]">{upgradeModal.message}</p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setUpgradeModal(null)}
                className="flex-1 rounded-full border border-[#DECBB8] py-2 font-ui text-xs font-semibold text-[#6E564C]"
              >
                Later
              </button>
              <Link
                to="/pricing"
                className="flex-1 rounded-full bg-[#740018] py-2 font-ui text-xs font-semibold text-white hover:bg-[#5C0013]"
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      )}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-3 text-white">
            <span className="rounded-full bg-white/15 px-3 py-1 font-ui text-xs font-semibold">
              {(photoIdx % displayPhotos.length) + 1} / {displayPhotos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen slider"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative flex max-h-[82vh] w-full max-w-5xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentPhoto}
              alt={member?.name || "Profile photo"}
              className="max-h-[82vh] max-w-full rounded-xl object-contain select-none"
            />

            {displayPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevPhoto}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85 sm:left-4"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85 sm:right-4"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {displayPhotos.length > 1 && (
            <div
              className="mt-3 flex items-center gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {displayPhotos.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    idx === photoIdx % displayPhotos.length
                      ? "border-[#F89F4D] opacity-100"
                      : "border-transparent opacity-55 hover:opacity-90"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-24 shrink-0 font-body text-[#846E65]">{label}</span>
      <span className="font-body text-[#846E65]">:</span>
      <span className="truncate font-ui font-semibold text-[#2D090F]">
        {value || "Not specified"}
      </span>
    </div>
  );
}
