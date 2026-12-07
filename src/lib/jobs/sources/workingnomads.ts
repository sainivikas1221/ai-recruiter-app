import type { FetchJson, NormalizedJob } from "../types";
import { htmlToText, toDate } from "../text";

type WorkingNomadsJob = {
  url: string;
  title: string;
  description?: string;
  company_name?: string;
  category_name?: string;
  tags?: string;
  location?: string;
  pub_date?: string;
};

/**
 * Remote-only job board with a public feed of its latest jobs, no key:
 * https://www.workingnomads.com/api/exposed_jobs/ . Every job is remote; `location` says who may apply.
 * The feed has no search, so ranking picks the jobs that match the user's roles.
 */
export async function fetchWorkingNomads(fetchJson: FetchJson): Promise<NormalizedJob[]> {
  const data = (await fetchJson("https://www.workingnomads.com/api/exposed_jobs/", { timeoutMs: 30000 })) as
    | WorkingNomadsJob[]
    | null;

  return (Array.isArray(data) ? data : [])
    .filter((j) => j.url && j.title)
    .map((j) => ({
      source: "workingnomads",
      externalId: j.url.replace(/\/+$/, "").split("/").pop() || j.url,
      company: j.company_name?.trim() || "Unknown company",
      title: j.title.trim(),
      location: j.location?.trim() || "Remote",
      workMode: "remote" as const,
      employmentType: null,
      salaryMin: null,
      salaryMax: null,
      salaryCurrency: null,
      url: j.url,
      description: htmlToText(j.description),
      postedAt: toDate(j.pub_date),
      applyViaAts: false,
    }));
}
