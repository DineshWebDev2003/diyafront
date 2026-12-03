import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  Users,
} from "lucide-react";
import { AuthShell } from "@/components/layout/AuthShell";
import { apiGet, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/register")({
  component: Register,
});

const PROFILE_FOR_OPTIONS = ["Self", "Son", "Daughter", "Brother", "Sister", "Relative", "Friend"];
const MOTHER_TONGUES = ["Tamil", "Telugu", "Malayalam", "Kannada", "Hindi", "English", "Urdu", "Marathi"];

const isGmailFormat = (val: string) => /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(val.trim());

function Register() {
  const [profileFor, setProfileFor] = useState("Self");
  const [gender, setGender] = useState("female");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [religion, setReligion] = useState("Hindu");
  const [community, setCommunity] = useState("");
  const [motherTongue, setMotherTongue] = useState("Tamil");
  const [state, setState] = useState("Tamil Nadu");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Gmail auto-check state (checked directly against our DB, no OTP)
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [emailChecking, setEmailChecking] = useState(false);
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);

  // Auto-check the Gmail against the DB shortly after the user stops typing
  useEffect(() => {
    const trimmed = email.trim().toLowerCase();
    setEmailAvailable(null);

    if (!trimmed) {
      setGmailError(null);
      setEmailChecking(false);
      return;
    }
    if (!isGmailFormat(trimmed)) {
      setGmailError("Only @gmail.com addresses are allowed.");
      setEmailChecking(false);
      return;
    }

    setGmailError(null);
    setEmailChecking(true);

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await apiGet<{ available: boolean }>("/auth/check-email", {
          email: trimmed,
        });
        if (cancelled) return;
        if (!res.available) {
          setGmailError("This Gmail is already registered. Please login instead.");
          setEmailAvailable(false);
        } else {
          setEmailAvailable(true);
        }
      } catch {
        if (!cancelled) setEmailAvailable(null);
      } finally {
        if (!cancelled) setEmailChecking(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [email]);

  const { data: religions = [] } = useQuery({
    queryKey: ["reg-religions"],
    queryFn: () => apiGet<{ id?: number; name: string }[]>("/reference/religions"),
  });
  const religionId = religions.find((r) => r.name === religion)?.id;

  const { data: castes = [] } = useQuery({
    queryKey: ["reg-castes", religionId],
    queryFn: () =>
      apiGet<{ name: string }[]>("/reference/castes", religionId ? { religion_id: religionId } : undefined),
  });

  const { data: states = [] } = useQuery({
    queryKey: ["reg-states"],
    queryFn: () => apiGet<{ id?: number; name: string }[]>("/reference/states"),
  });
  const stateId = states.find((s) => s.name === state)?.id;

  const { data: cities = [] } = useQuery({
    queryKey: ["reg-cities", stateId],
    queryFn: () =>
      apiGet<{ name: string }[]>("/reference/cities", stateId ? { state_id: stateId } : undefined),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGmailFormat(email)) {
      setError("Only @gmail.com email addresses are allowed.");
      return;
    }
    if (gmailError) {
      setError(gmailError);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const check = await apiGet<{ available: boolean }>("/auth/check-email", {
        email: email.trim().toLowerCase(),
      });
      if (!check.available) {
        setError("This Gmail is already registered. Please login instead.");
        setLoading(false);
        return;
      }
      const data = await apiRequest<{ token?: string }>("/auth/register", {
        method: "POST",
        body: {
          name,
          email,
          password,
          password_confirmation: confirmPassword,
          phone,
          gender,
          dob: dob || undefined,
          religion,
          community: community || undefined,
          mother_tongue: motherTongue,
          profile_for: profileFor,
          state,
          city: city || undefined,
        },
      });
      if (data.token) {
        localStorage.setItem("auth_token", data.token);
        window.location.href = "/complete-profile";
        return;
      }
      window.location.href = "/login";
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h2 className="text-center font-heading text-[24px] font-bold leading-tight text-[#4A000E] sm:text-[28px] lg:text-[#740018]">
        Start Your Journey!
      </h2>
      <p className="mt-1 text-center font-body text-[12.5px] text-[#5E4B43] sm:text-[13px] lg:text-[#846E65]">
        Create a free account to find your perfect match.
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-600 sm:text-sm">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5 sm:mt-5">
        {/* Profile For & Gender */}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#7A5C38]" />
            <select
              value={profileFor}
              onChange={(e) => setProfileFor(e.target.value)}
              aria-label="Profile For"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            >
              {PROFILE_FOR_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  For: {opt}
                </option>
              ))}
            </select>
          </label>
          <select
            name="gender"
            autoComplete="sex"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            aria-label="Gender"
            className="rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2 font-body text-xs text-[#202020] focus:border-[#F89F4D] focus:outline-none"
          >
            <option value="female">Bride (Female)</option>
            <option value="male">Groom (Male)</option>
          </select>
        </div>

        {/* Name */}
        <label className="flex items-center gap-2.5 rounded-xl border border-[#D4AF6A]/80 bg-[#F3E1BE]/70 px-3.5 py-2.5 focus-within:border-[#F89F4D] lg:border-[#E5D9CC] lg:bg-white">
          <User className="h-4 w-4 shrink-0 text-[#7A5C38]" />
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Full Name"
            className="w-full bg-transparent font-body text-xs text-[#202020] placeholder:text-[#7A6655] focus:outline-none sm:text-sm"
          />
        </label>

        {/* DOB & Phone */}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#846E65]" />
            <input
              type="date"
              name="bday"
              autoComplete="bday"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
              aria-label="Date of Birth"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#846E65]" />
            <input
              type="tel"
              name="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="Mobile Number"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            />
          </label>
        </div>

        {/* Gmail (auto-checked against DB) */}
        <div className="space-y-2">
          <label
            className={`flex items-center gap-2.5 rounded-xl border bg-white/90 px-3.5 py-2.5 focus-within:border-[#F89F4D] ${
              gmailError
                ? "border-red-400"
                : emailAvailable
                  ? "border-emerald-500 bg-emerald-50/40"
                  : "border-[#DECBB8]"
            }`}
          >
            <Mail className="h-4 w-4 shrink-0 text-[#846E65]" />
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Gmail Address (example@gmail.com)"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none sm:text-sm"
            />
            {emailChecking && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#846E65]" />
            )}
            {!emailChecking && emailAvailable && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
          </label>

          {gmailError && (
            <p className="px-1 text-[11px] font-medium text-red-600">{gmailError}</p>
          )}
          {!emailChecking && emailAvailable && !gmailError && (
            <p className="px-1 text-[11px] font-medium text-emerald-700">
              Gmail is available.
            </p>
          )}
        </div>

        {/* Religion, Caste, Mother Tongue */}
        <div className="grid grid-cols-3 gap-1.5">
          <select
            value={religion}
            onChange={(e) => {
              setReligion(e.target.value);
              setCommunity("");
            }}
            aria-label="Religion"
            className="rounded-xl border border-[#DECBB8] bg-white/90 px-2 py-2 font-body text-[11px] text-[#202020] focus:outline-none"
          >
            {(religions.length > 0 ? religions : [{ name: "Hindu" }, { name: "Christian" }, { name: "Muslim" }]).map(
              (r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              )
            )}
          </select>

          <select
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            aria-label="Community / Caste"
            className="rounded-xl border border-[#DECBB8] bg-white/90 px-2 py-2 font-body text-[11px] text-[#202020] focus:outline-none"
          >
            <option value="">Caste</option>
            {castes.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1 rounded-xl border border-[#DECBB8] bg-white/90 px-2 py-2">
            <Languages className="h-3 w-3 shrink-0 text-[#846E65]" />
            <select
              value={motherTongue}
              onChange={(e) => setMotherTongue(e.target.value)}
              aria-label="Mother Tongue"
              className="w-full bg-transparent font-body text-[11px] text-[#202020] focus:outline-none"
            >
              {MOTHER_TONGUES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* State & City */}
        <div className="grid grid-cols-2 gap-2">
          <select
            name="address-level1"
            autoComplete="address-level1"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setCity("");
            }}
            aria-label="State"
            className="rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2 font-body text-xs text-[#202020] focus:outline-none"
          >
            {(states.length > 0 ? states : [{ name: "Tamil Nadu" }, { name: "Karnataka" }, { name: "Kerala" }]).map(
              (s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              )
            )}
          </select>

          <label className="flex items-center gap-1.5 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#846E65]" />
            <select
              name="address-level2"
              autoComplete="address-level2"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="City"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            >
              <option value="">Select City</option>
              {cities.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Password & Confirm */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2.5 focus-within:border-[#F89F4D]">
            <Lock className="h-4 w-4 shrink-0 text-[#846E65]" />
            <input
              type={showPw ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Password (8+ chars)"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-[#DECBB8] bg-white/90 px-3 py-2.5 focus-within:border-[#F89F4D]">
            <input
              type={showPw ? "text" : "password"}
              name="password_confirmation"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Confirm Password"
              className="w-full bg-transparent font-body text-xs text-[#202020] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="shrink-0 text-[#846E65] hover:text-[#740018]"
              aria-label="Toggle password"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>
        </div>

        {/* Terms */}
        <label className="flex cursor-pointer items-start gap-2 pt-0.5 font-body text-[11.5px] leading-snug text-[#5E4B43]">
          <input
            type="checkbox"
            required
            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-[#D4C3B3] accent-[#740018]"
          />
          I agree to the Terms of Use & Privacy Policy
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#5E0012_0%,#740018_50%,#4A000E_100%)] py-2.5 font-ui text-sm font-semibold text-white shadow-[0_8px_20px_rgba(74,0,14,0.35)] transition-all hover:opacity-90 active:scale-[.98] disabled:opacity-60 sm:py-3"
        >
          {loading ? "Creating…" : "Register Free"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="mt-4 text-center font-body text-[12.5px] text-[#3A2B24] sm:text-[13px]">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-ui text-[12.5px] font-bold text-[#C97A16] hover:underline sm:text-[13px] lg:text-[#F89F4D]"
        >
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
