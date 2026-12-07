import type { FetchJson, NormalizedJob } from "../types";
import { htmlToText, toDate } from "../text";

type RemoteOkJob = {
  id?: string | number;
  slug?: string;
  epoch?: number;
  date?: string;
  company?: string;
  position?: string;
  tags?: string[];
  description?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  apply_url?: string;
  url?: string;
};

/**
 * Remote jobs API, no key: https://remoteok.com/api . Its terms ask that we link back to Remote OK
 * (a followed link) and name it as the source, which the job card does.
 * The first array element is the legal notice, not a job.
 */
export async function fetchRemoteOk(fetchJson: FetchJson): Promise<NormalizedJob[]> {
  const data = (await fetchJson("https://remoteok.com/api", { timeoutMs: 30000 })) as RemoteOkJob[] | null;

  return (Array.isArray(data) ? data : [])
    .filter((j) => j.id && j.position && j.url)
    .map((j) => ({
      source: "remoteok",
      externalId: String(j.id),
      company: j.company?.trim() || "Unknown company",
      title: htmlToText(j.position) ?? j.position!.trim(),
      location: j.location?.trim() || "Remote",
      workMode: "remote" as const,
      employmentType: null,
      // Remote OK gives yearly USD; 0 means not stated.
      salaryMin: j.salary_min || null,
      salaryMax: j.salary_max || null,
      salaryCurrency: j.salary_min || j.salary_max ? "USD" : null,
      // Keep the Remote OK page as the link, as its terms ask.
      url: j.url!,
      description: htmlToText(j.description),
      postedAt: j.epoch ? new Date(j.epoch * 1000) : toDate(j.date),
      applyViaAts: false,
    }));
}
