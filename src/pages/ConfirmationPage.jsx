import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, Radar } from "lucide-react";
import { Brand } from "../components/Brand";
import { track } from "../lib/analytics";
import { updateCountryFunnel } from "../lib/attribution";

const initialSurvey = {
  currentRole: "",
  yearsExperience: "",
  employmentStatus: "",
  targetRole: "",
  countryOfResidence: "",
  targetCountries: [],
  applicationsPerWeek: "",
  hoursJobSearchingPerWeek: "",
  biggestApplicationBottleneck: "",
  preferredMode: "",
  jobSearchUrgency: "",
  preferredLanguage: "",
  researchInterviewOptIn: false,
};

const options = {
  yearsExperience: [["0-1", "0–1 years"], ["2-4", "2–4 years"], ["5-7", "5–7 years"], ["8-10", "8–10 years"], ["10+", "More than 10 years"]],
  employmentStatus: [["employed", "Employed"], ["unemployed", "Between roles"], ["freelance", "Freelance or contract"], ["student", "Student"], ["other", "Other"]],
  applicationsPerWeek: [["0-4", "0–4"], ["5-14", "5–14"], ["15-24", "15–24"], ["25-49", "25–49"], ["50+", "50 or more"]],
  hoursJobSearchingPerWeek: [["0-2", "0–2 hours"], ["3-5", "3–5 hours"], ["6-10", "6–10 hours"], ["11-20", "11–20 hours"], ["20+", "More than 20 hours"]],
  biggestApplicationBottleneck: [["finding_roles", "Finding relevant roles"], ["tailoring_documents", "Tailoring CVs and cover letters"], ["application_forms", "Completing application forms"], ["tracking_follow_up", "Tracking and follow-up"], ["interview_preparation", "Interview preparation"], ["other", "Other"]],
  preferredMode: [["discover", "Discover: find and rank roles"], ["prepare", "Prepare: tailor application materials"], ["approval", "Approval: prepare, then ask before applying"], ["autopilot", "Autopilot: apply within my rules on supported workflows"]],
  jobSearchUrgency: [["within_30_days", "I need a role within 30 days"], ["30_60_days", "Within 30–60 days"], ["60_90_days", "Within 60–90 days"], ["exploring", "I am exploring"]],
  preferredLanguage: [["en", "English"], ["de", "German"], ["ar", "Arabic"], ["other", "Other"]],
};

function SelectField({ label, name, value, onChange, items }) {
  return (
    <label className="survey-field">
      <span>{label}</span>
      <select name={name} value={value} onChange={onChange} required>
        <option value="">Select one</option>
        {items.map(([optionValue, optionLabel]) => (
          <option value={optionValue} key={optionValue}>{optionLabel}</option>
        ))}
      </select>
    </label>
  );
}

function ReferralAction({ code }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const link = window.location.origin + "/?ref=" + encodeURIComponent(code);
    await navigator.clipboard.writeText(link);
    setCopied(true);
    track("referral_link_copied");
  }

  return (
    <div className="referral-action">
      <p>Know someone who wants automation without losing control? Share your founding-waitlist link.</p>
      <button className="button button-primary" type="button" onClick={copyLink}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Referral link copied" : "Copy my referral link"}
      </button>
    </div>
  );
}

export function ConfirmationPage() {
  const status = new URLSearchParams(window.location.search).get("status");
  const confirmed = status === "confirmed";
  const [surveyVisible, setSurveyVisible] = useState(false);
  const [survey, setSurvey] = useState(initialSurvey);
  const [submitState, setSubmitState] = useState({ status: "idle", message: "" });
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    if (!confirmed) return;
    track("waitlist_confirmed");
    fetch("/api/session", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (result?.referralCode) setReferralCode(result.referralCode);
        if (result?.surveyCompletedAt) {
          setSubmitState({ status: "success", message: "Your early-access profile is saved." });
        }
      })
      .catch(() => undefined);
  }, [confirmed]);

  function showSurvey() {
    setSurveyVisible(true);
    track("persona_survey_started");
    window.setTimeout(() => document.getElementById("persona-survey")?.focus(), 0);
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    setSurvey((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  function handleCountryChange(event) {
    const { value, checked } = event.target;
    setSurvey((current) => ({
      ...current,
      targetCountries: checked
        ? [...new Set([...current.targetCountries, value])]
        : current.targetCountries.filter((country) => country !== value),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitState({ status: "loading", message: "" });
    try {
      const response = await fetch("/api/survey", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(survey),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmitState({ status: "error", message: result.message || "The survey could not be saved. Please try again." });
        return;
      }
      updateCountryFunnel(survey.countryOfResidence);
      track("persona_survey_completed", {
        preferred_mode: survey.preferredMode,
        job_search_urgency: survey.jobSearchUrgency,
        applications_per_week: survey.applicationsPerWeek,
        years_experience: survey.yearsExperience,
        country_funnel: survey.countryOfResidence,
        locale: survey.preferredLanguage,
      });
      if (survey.researchInterviewOptIn) track("research_interview_opted_in");
      setReferralCode(result.referralCode || referralCode);
      setSubmitState({ status: "success", message: "Your early-access profile is saved." });
    } catch {
      setSubmitState({ status: "error", message: "The survey could not be reached. Your answers are still here; please try again." });
    }
  }

  if (!confirmed) {
    const expired = status === "expired";
    return (
      <div className="flow-page">
        <header className="flow-header"><Brand /></header>
        <main className="flow-card compact-flow-card">
          <span className="closing-icon"><Radar aria-hidden="true" /></span>
          <h1>{expired ? "This confirmation link expired." : "This confirmation link is not valid."}</h1>
          <p>{expired ? "Join the waitlist again to receive a fresh confirmation link." : "Return to the waitlist and request a new link."}</p>
          <a className="button button-accent" href="/#founding-waitlist">Return to the waitlist <ArrowRight aria-hidden="true" /></a>
        </main>
      </div>
    );
  }

  return (
    <div className="flow-page">
      <header className="flow-header"><Brand /></header>
      <main className="flow-card">
        <span className="flow-kicker"><span className="live-dot" aria-hidden="true" /> Email confirmed</span>
        <h1>You’re on the founding waitlist.</h1>
        <p className="flow-lede">Help us personalize Job Radar and decide who should receive the first access waves. The survey takes approximately one minute.</p>
        {!surveyVisible && submitState.status !== "success" ? (
          <div className="flow-actions">
            <button className="button button-accent button-large" type="button" onClick={showSurvey}>
              Personalize my early access <ArrowRight aria-hidden="true" />
            </button>
            <a className="button button-text" href="/">Not now</a>
          </div>
        ) : null}

        {surveyVisible && submitState.status !== "success" ? (
          <form className="persona-survey ph-no-capture" id="persona-survey" onSubmit={handleSubmit} tabIndex={-1}>
            <div className="survey-grid">
              <label className="survey-field">
                <span>Current or most recent role</span>
                <input name="currentRole" value={survey.currentRole} onChange={handleChange} maxLength={120} required />
              </label>
              <SelectField label="Years of experience" name="yearsExperience" value={survey.yearsExperience} onChange={handleChange} items={options.yearsExperience} />
              <SelectField label="Employment status" name="employmentStatus" value={survey.employmentStatus} onChange={handleChange} items={options.employmentStatus} />
              <label className="survey-field">
                <span>Target role or role family</span>
                <input name="targetRole" value={survey.targetRole} onChange={handleChange} maxLength={120} required />
              </label>
              <SelectField label="Country of residence" name="countryOfResidence" value={survey.countryOfResidence} onChange={handleChange} items={[["US", "United States"], ["DE", "Germany"], ["AE", "United Arab Emirates"], ["OTHER", "Other"]]} />
              <fieldset className="survey-field survey-checkboxes">
                <legend>Target countries</legend>
                {[["US", "United States"], ["DE", "Germany"], ["AE", "United Arab Emirates"], ["OTHER", "Other"]].map(([value, label]) => (
                  <label key={value}><input type="checkbox" value={value} checked={survey.targetCountries.includes(value)} onChange={handleCountryChange} /> {label}</label>
                ))}
              </fieldset>
              <SelectField label="Approximate applications per week" name="applicationsPerWeek" value={survey.applicationsPerWeek} onChange={handleChange} items={options.applicationsPerWeek} />
              <SelectField label="Hours spent job searching per week" name="hoursJobSearchingPerWeek" value={survey.hoursJobSearchingPerWeek} onChange={handleChange} items={options.hoursJobSearchingPerWeek} />
              <SelectField label="Biggest application bottleneck" name="biggestApplicationBottleneck" value={survey.biggestApplicationBottleneck} onChange={handleChange} items={options.biggestApplicationBottleneck} />
              <SelectField label="Preferred mode" name="preferredMode" value={survey.preferredMode} onChange={handleChange} items={options.preferredMode} />
              <SelectField label="Job-search urgency" name="jobSearchUrgency" value={survey.jobSearchUrgency} onChange={handleChange} items={options.jobSearchUrgency} />
              <SelectField label="Preferred language" name="preferredLanguage" value={survey.preferredLanguage} onChange={handleChange} items={options.preferredLanguage} />
            </div>
            <label className="interview-opt-in">
              <input type="checkbox" name="researchInterviewOptIn" checked={survey.researchInterviewOptIn} onChange={handleChange} />
              <span>I’m willing to join a 20-minute Job Radar research interview.</span>
            </label>
            {survey.targetCountries.length === 0 ? <p className="survey-hint">Choose at least one target country.</p> : null}
            {submitState.status === "error" ? <p className="form-error" role="alert">{submitState.message}</p> : null}
            <button className="button button-accent button-large" type="submit" disabled={submitState.status === "loading" || survey.targetCountries.length === 0}>
              Save my early-access profile <ArrowRight aria-hidden="true" />
            </button>
          </form>
        ) : null}

        {submitState.status === "success" ? (
          <div className="survey-success" role="status">
            <Check aria-hidden="true" />
            <div><h2>Profile saved.</h2><p>{submitState.message}</p></div>
            {referralCode ? <ReferralAction code={referralCode} /> : null}
            <a className="button button-text" href="/">Return to Job Radar</a>
          </div>
        ) : null}
      </main>
    </div>
  );
}
