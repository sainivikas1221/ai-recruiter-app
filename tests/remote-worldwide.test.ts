import { describe, expect, it } from "vitest";
import { remoteOpenTo, restrictedElsewhere, soundsHybrid, userPlaces } from "@/lib/jobs/geo";
import { scoreJob, type RankableJob } from "@/lib/jobs/rank";
import { relatedRoles } from "@/lib/jobs/roles";
import type { Preferences } from "@/lib/profile";

const delhi = userPlaces(["Delhi"]);
const NOW = new Date("2026-12-07T00:00:00Z");

const prefs = {
  roles: ["Graphic Designer", "Web Designer", "UI UX Expert", "Video Editing", "AI Consultant"],
  skills: [],
  locations: ["Delhi"],
  workModes: ["remote"],
  jobTypes: [],
  salaryMin: null,
  salaryTarget: null,
  salaryCurrency: null,
} as unknown as Preferences;

function job(over: Partial<RankableJob>): RankableJob {
  return {
    id: "x:1", source: "x", externalId: "1", company: "Acme", title: "AI Consultant", location: "Worldwide",
    workMode: "remote", employmentType: null, salaryMin: null, salaryMax: null, salaryCurrency: null,
    url: "https://example.com", description: "Help clients adopt AI.", postedAt: NOW, fetchedAt: NOW,
    applyViaAts: false, ...over,
  };
}

describe("remote jobs someone in Delhi can apply to", () => {
  it("reads locations that name other places", () => {
    expect(remoteOpenTo("Anywhere in the US", delhi)).toBe(false);
    expect(remoteOpenTo("Remote - Texas", delhi)).toBe(false);
    expect(remoteOpenTo("USA, Canada, Ireland and UK ONLY", delhi)).toBe(false);
    expect(remoteOpenTo("Latin America", delhi)).toBe(false);
    expect(remoteOpenTo("Philippines", delhi)).toBe(false);
    expect(remoteOpenTo("EU, India, Singapore, US", delhi)).toBe("country");
    expect(remoteOpenTo("Europe, LATAM, APAC, the U.S., Canada", delhi)).toBe("country");
    expect(remoteOpenTo("Global", delhi)).toBe("worldwide");
    expect(remoteOpenTo("Remote", delhi)).toBe("worldwide");
  });

  it("spots descriptions that limit who can apply", () => {
    expect(restrictedElsewhere("Candidates must be based in the United States.", delhi)).toBe(true);
    expect(restrictedElsewhere("You must reside in the EU or UK to be considered.", delhi)).toBe(true);
    expect(restrictedElsewhere("This role is only open to candidates in Canada.", delhi)).toBe(true);
    expect(restrictedElsewhere("Applicants must be authorized to work in the US.", delhi)).toBe(true);
    expect(restrictedElsewhere("We hire US-based contractors.", delhi)).toBe(true);
    expect(restrictedElsewhere("Open to US residents.", delhi)).toBe(true);
    expect(restrictedElsewhere("Remote (USA only).", delhi)).toBe(true);

    expect(restrictedElsewhere("You must be located in India or the US.", delhi)).toBe(false);
    expect(restrictedElsewhere("Work from anywhere in the world. Our HQ is in New York.", delhi)).toBe(false);
    expect(restrictedElsewhere("You must be legally allowed to work in the country where you live.", delhi)).toBe(false);
    expect(restrictedElsewhere("Fluent English only. Citizens of the world welcome.", delhi)).toBe(false);
  });

  it("spots remote listings that are really hybrid", () => {
    expect(soundsHybrid("This is a hybrid role with 2 days a week in the office.")).toBe(true);
    expect(soundsHybrid("Expect 3 days per week in our office in Berlin.")).toBe(true);
    expect(soundsHybrid("We build hybrid cloud tools. Fully remote team.")).toBe(false);
  });

  it("keeps only 100% remote jobs open to India", () => {
    expect(scoreJob(job({}), prefs, NOW)).not.toBeNull();
    expect(scoreJob(job({ location: "Remote, India" }), prefs, NOW)!.local).toBe(true);
    expect(scoreJob(job({ location: "USA only" }), prefs, NOW)).toBeNull();
    expect(scoreJob(job({ description: "You must be based in the UK." }), prefs, NOW)).toBeNull();
    expect(scoreJob(job({ description: "Hybrid role: 2 days a week in the office." }), prefs, NOW)).toBeNull();
    // An office or hybrid job in Delhi is not remote.
    expect(scoreJob(job({ location: "New Delhi, India", workMode: "hybrid" }), prefs, NOW)).toBeNull();
    expect(scoreJob(job({ location: "New Delhi, India", workMode: null }), prefs, NOW)).toBeNull();
  });

  it("matches the user's roles in the way employers write them", () => {
    for (const title of ["AI Consultant", "AI Automation Specialist", "Senior UX Designer", "Video Editor", "Web Designer", "Graphic Designer"]) {
      expect(scoreJob(job({ title }), prefs, NOW), title).not.toBeNull();
    }
    expect(scoreJob(job({ title: "Account Executive" }), prefs, NOW)).toBeNull();
    expect(relatedRoles("AI Consultant")).toContain("ai specialist");
  });
});
