import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { ApplicationDialog } from "./components/application-dialog";
import { Input } from "./components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import { Spotlight } from "./components/ui/spotlight";

const CITY_ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
};

function normalizeCity(city) {
  const trimmed = city.trim();
  const formatted = trimmed.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  return CITY_ALIASES[trimmed.toLowerCase()] ?? formatted;
}

function acceptsFreshers(experience) {
  const value = experience.toLowerCase();
  if (value.includes("fresher") || value.includes("intern")) return true;
  const years = value.match(/\d+(?:\.\d+)?/g)?.map(Number);
  return years?.length > 0 && Math.min(...years) <= 1;
}

function prepareJobs(jobs) {
  return [...new Map(
    jobs
    .filter((job) => acceptsFreshers(job.experience))
    .map((job) => {
      const normalizedJob = { ...job, city: normalizeCity(job.city) };
      const key = `${job.company.toLowerCase()}|${job.title.toLowerCase()}|${normalizedJob.city.toLowerCase()}`;
      return [key, normalizedJob];
    }),
  ).values()].sort((a, b) => b.posted_on.localeCompare(a.posted_on));
}

const companyColors = [
  "bg-[#eaf1ff] text-[#3b5ea7]",
  "bg-[#fff0e8] text-[#aa5b32]",
  "bg-[#f1eaff] text-[#7652a6]",
  "bg-[#e7f5eb] text-[#3c7c53]",
  "bg-[#fff4d9] text-[#9a7527]",
];
const APPLICATIONS_STORAGE_KEY = "firststep-applications";
const PREFERENCES_STORAGE_KEY = "firststep-feed-preferences";
const PAGE_SIZE = 10;
const CATEGORY_OPTIONS = [
  { id: "all", label: "All roles" },
  { id: "technology", label: "IT & Software" },
  { id: "data", label: "Data & Analytics" },
  { id: "product", label: "Product" },
  { id: "design", label: "Design" },
  { id: "marketing", label: "Marketing" },
  { id: "sales", label: "Sales & Business" },
  { id: "hr", label: "HR" },
  { id: "operations", label: "Operations" },
  { id: "support", label: "Customer Support" },
];

function categorizeJob(title) {
  const value = title.toLowerCase();
  if (/human resources|\bhr\b|recruit|talent acquisition|people ops/.test(value)) return "hr";
  if (/operations?|supply chain|logistics|administrative/.test(value)) return "operations";
  if (/customer support|customer success|service desk/.test(value)) return "support";
  if (/product|product owner/.test(value)) return "product";
  if (/marketing|content|seo|social media/.test(value)) return "marketing";
  if (/sales|business development|account executive/.test(value)) return "sales";
  if (/design|designer|ux|ui\b/.test(value)) return "design";
  if (/analyst|data science|business intelligence/.test(value)) return "data";
  if (/developer|engineer|software|frontend|backend|devops|\bit\b/.test(value)) {
    return "technology";
  }
  return "other";
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function JobCard({ job, index, applied, onApply }) {
  const initials = job.company
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Card
      className="group flex min-h-36 w-full flex-col p-6 transition duration-200 hover:-translate-y-0.5 hover:border-black/[0.13] hover:shadow-[0_16px_44px_rgba(23,34,29,0.09)] sm:p-8"
      style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
    >
      <div className="flex w-full min-w-0 flex-1 items-start gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${companyColors[index % companyColors.length]}`}
          aria-hidden="true"
        >
          {initials}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="truncate text-[17px] font-semibold tracking-[-0.03em] text-ink sm:text-lg">
              {job.title}
            </h2>
            <Badge variant="accent">Fresher friendly</Badge>
          </div>
          <p className="mt-1 truncate text-sm font-medium text-[#526057]">{job.company}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {job.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BriefcaseBusiness className="h-3.5 w-3.5" />
              {job.experience}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              {formatDate(job.posted_on)}
            </span>
          </div>
        </div>
      </div>
      <Button
        type="button"
        variant={applied ? "outline" : "default"}
        className={`mt-5 w-full shrink-0 sm:mt-6 sm:w-auto ${
          applied ? "cursor-not-allowed bg-[#eff2ed] text-muted opacity-100" : ""
        }`}
        disabled={applied}
        onClick={() => onApply(job)}
      >
        {applied ? (
          <>
            <Check className="h-4 w-4" />
            Applied
          </>
        ) : (
          "Apply"
        )}
      </Button>
    </Card>
  );
}

function JobCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex min-h-36 w-full animate-pulse flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-8"
    >
      <div className="flex w-full items-start gap-4">
        <div className="h-12 w-12 shrink-0 rounded-2xl bg-[#edf0eb]" />
        <div className="w-full space-y-3 pt-1">
          <div className="h-4 w-2/3 rounded bg-[#edf0eb]" />
          <div className="h-3 w-1/3 rounded bg-[#f1f3ef]" />
          <div className="h-3 w-1/2 rounded bg-[#f1f3ef]" />
        </div>
      </div>
      <div className="h-9 w-full rounded-full bg-[#edf0eb] sm:w-28" />
    </Card>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [page, setPage] = useState(1);
  const [fresherJobs, setFresherJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [applications, setApplications] = useState({});
  const [storageError, setStorageError] = useState("");
  const [preferenceError, setPreferenceError] = useState("");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    try {
      const savedPreferences = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (savedPreferences) {
        const parsedPreferences = JSON.parse(savedPreferences);
        if (
          !parsedPreferences ||
          typeof parsedPreferences !== "object" ||
          Array.isArray(parsedPreferences)
        ) {
          throw new Error("Saved feed preferences have an invalid format.");
        }
        if (CATEGORY_OPTIONS.some((option) => option.id === parsedPreferences.category)) {
          setCategory(parsedPreferences.category);
        }
        if (typeof parsedPreferences.city === "string") setCity(parsedPreferences.city);
        if (typeof parsedPreferences.sortNewest === "boolean") {
          setSortNewest(parsedPreferences.sortNewest);
        }
      }
    } catch (error) {
      console.error("Failed to restore feed preferences.", error);
      setPreferenceError("Your saved feed filters couldn't be restored.");
    } finally {
      setPreferencesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      window.localStorage.setItem(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify({ category, city, sortNewest }),
      );
      setPreferenceError("");
    } catch (error) {
      console.error("Failed to save feed preferences.", error);
      setPreferenceError("Your filter preference couldn't be saved in this browser.");
    }
  }, [category, city, preferencesLoaded, sortNewest]);

  useEffect(() => {
    try {
      const savedApplications = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      if (savedApplications) {
        const parsedApplications = JSON.parse(savedApplications);
        if (
          !parsedApplications ||
          typeof parsedApplications !== "object" ||
          Array.isArray(parsedApplications)
        ) {
          throw new Error("Saved application data has an invalid format.");
        }
        setApplications(parsedApplications);
      }
    } catch (error) {
      console.error("Failed to restore saved applications.", error);
      setStorageError("Saved applications could not be restored from this browser.");
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setLoadError("");

    import("../../data/jobs.json")
      .then(({ default: jobData }) => {
        if (isCurrent) setFresherJobs(prepareJobs(jobData));
      })
      .catch((error) => {
        console.error("Failed to load the fresher job feed.", error);
        if (isCurrent) setLoadError("We couldn't load the jobs right now. Please try again.");
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [loadAttempt]);

  const cities = useMemo(
    () => [...new Set(fresherJobs.map((job) => job.city))].sort((a, b) => a.localeCompare(b)),
    [fresherJobs],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map(CATEGORY_OPTIONS.map((option) => [option.id, 0]));
    for (const job of fresherJobs) {
      const categoryId = categorizeJob(job.title);
      counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
    }
    return counts;
  }, [fresherJobs]);

  const filteredJobs = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    const matchingJobs = fresherJobs.filter((job) => {
      const matchesCity = city === "all" || job.city === city;
      const jobCategory = categorizeJob(job.title);
      const matchesCategory = category === "all" || jobCategory === category;
      const matchesSearch =
        !searchTerm ||
        `${job.title} ${job.company} ${job.city}`.toLowerCase().includes(searchTerm);
      return matchesCity && matchesCategory && matchesSearch;
    });
    return sortNewest ? matchingJobs : [...matchingJobs].reverse();
  }, [category, city, fresherJobs, query, sortNewest]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const visiblePage = Math.min(page, totalPages);
  const pageJobs = filteredJobs.slice((visiblePage - 1) * PAGE_SIZE, visiblePage * PAGE_SIZE);
  const firstVisiblePage = Math.max(1, Math.min(visiblePage - 2, totalPages - 4));
  const pageButtons = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstVisiblePage + index,
  );

  function clearFilters() {
    setQuery("");
    setCity("all");
    setCategory("all");
    setPage(1);
  }

  function updateCategory(value) {
    setCategory(value);
    setPage(1);
  }

  function saveApplication(application) {
    if (!selectedJob) return "Choose a role before submitting your application.";

    try {
      const savedApplications = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      const existing = savedApplications ? JSON.parse(savedApplications) : {};
      if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
        throw new Error("Saved application data has an invalid format.");
      }

      const updatedApplications = {
        ...existing,
        [selectedJob.id]: {
          ...application,
          jobId: selectedJob.id,
          jobTitle: selectedJob.title,
          company: selectedJob.company,
          submittedAt: new Date().toISOString(),
        },
      };
      window.localStorage.setItem(
        APPLICATIONS_STORAGE_KEY,
        JSON.stringify(updatedApplications),
      );
      setApplications(updatedApplications);
      setStorageError("");
      return null;
    } catch (error) {
      console.error("Failed to save the application in this browser.", error);
      setStorageError("Your application couldn't be saved in this browser.");
      return "We couldn't save your application. Check browser storage and try again.";
    }
  }

  return (
    <main className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <a href="#" className="inline-flex items-center gap-2.5" aria-label="FirstStep home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-leaf">
            <Check className="h-5 w-5" strokeWidth={2.8} />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.05em] text-ink">
            firststep<span className="text-[#7a8a7e]">.</span>
          </span>
        </a>
        <div className="hidden items-center gap-2 text-xs font-medium text-muted sm:flex">
          <span className="h-2 w-2 rounded-full bg-[#82b850]" />
          A little closer to your first job
        </div>
        <Button asChild variant="outline" size="sm" className="h-9 px-4">
          <a href="#jobs">
            Browse jobs
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </Button>
      </header>

      <section className="px-4 pb-8 pt-2 sm:px-8 sm:pb-12 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#17221d] px-5 py-10 text-white sm:px-10 sm:py-14 lg:px-16 lg:py-[4.5rem]">
          <Spotlight />
          <div className="relative z-10 max-w-2xl">
            <Badge className="border border-white/10 bg-white/[0.08] text-[#d9f4b1]">
              <Sparkles className="mr-1.5 h-3 w-3" />
              Your next chapter starts here
            </Badge>
            <h1 className="mt-6 max-w-xl text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.065em] sm:text-6xl lg:text-[4.25rem]">
              Your first job is <span className="text-[#c5f36b]">closer</span> than you think.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/65 sm:text-base sm:leading-7">
              Real opportunities for freshers, all in one place. Find a role that feels like your
              first step forward.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-white/75 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c5f36b] text-ink">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                Fresher friendly
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c5f36b] text-ink">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                Updated opportunities
              </span>
            </div>
          </div>
          <div className="relative z-10 mt-9 flex items-end gap-3 border-t border-white/10 pt-5 sm:absolute sm:bottom-10 sm:right-10 sm:mt-0 sm:border-0 sm:pt-0 lg:bottom-14 lg:right-16">
            <p className="text-4xl font-semibold tracking-[-0.06em] text-[#c5f36b]">
              {isLoading ? "—" : fresherJobs.length}
            </p>
            <p className="pb-1 text-xs leading-4 text-white/60">
              hand-picked
              <br />
              fresher roles
            </p>
          </div>
        </div>
      </section>

      <section id="jobs" className="mx-auto max-w-7xl scroll-mt-6 px-5 pb-20 sm:px-8 lg:px-10">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#758078]">
              The opportunity board
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.055em] text-ink sm:text-3xl">
              Fresh starts, right this way.
            </h2>
            <p className="mt-2 text-sm text-muted">
              {isLoading
                ? "Loading roles..."
                : `${filteredJobs.length} ${filteredJobs.length === 1 ? "role" : "roles"} · page ${visiblePage} of ${totalPages}`}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-fit px-2 text-muted"
            onClick={() => setSortNewest((current) => !current)}
            aria-label={`Sort by ${sortNewest ? "oldest" : "newest"} first`}
          >
            <Clock3 className="h-4 w-4" />
            {sortNewest ? "Newest first" : "Oldest first"}
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="mb-5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Browse by category
          </p>
          <div
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            role="group"
            aria-label="Filter jobs by category"
          >
            {CATEGORY_OPTIONS.map((option) => {
              const isSelected = category === option.id;
              const count = option.id === "all" ? fresherJobs.length : categoryCounts.get(option.id) ?? 0;
              return (
                <Button
                  key={option.id}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  aria-pressed={isSelected}
                  onClick={() => updateCategory(option.id)}
                  className="h-9 shrink-0 gap-2 px-3"
                >
                  {option.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                      isSelected ? "bg-white/15 text-white" : "bg-[#eff2ed] text-muted"
                    }`}
                  >
                    {isLoading ? "—" : count}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>

        <div className="mb-5 grid gap-2 rounded-2xl border border-black/[0.07] bg-white p-2 shadow-sm sm:grid-cols-[minmax(0,1fr)_230px]">
          <label className="flex min-w-0 items-center gap-2 pl-3">
            <Search className="h-[18px] w-[18px] shrink-0 text-muted" />
            <span className="sr-only">Search jobs, companies, or cities</span>
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search roles, companies, or cities..."
              className="h-11"
            />
          </label>
          <div className="flex items-center border-t border-black/[0.06] pt-1 sm:border-l sm:border-t-0 sm:pl-2 sm:pt-0">
            <MapPin className="ml-3 h-4 w-4 shrink-0 text-muted" />
            <Select
              value={city}
              onValueChange={(value) => {
                setCity(value);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filter by city">
                <SelectValue placeholder="All cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cities</SelectItem>
                {cities.map((cityName) => (
                  <SelectItem key={cityName} value={cityName}>
                    {cityName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {storageError && (
          <p role="status" className="mb-4 text-sm text-amber-800">
            {storageError}
          </p>
        )}
        {preferenceError && (
          <p role="status" className="mb-4 text-sm text-amber-800">
            {preferenceError}
          </p>
        )}

        {isLoading ? (
          <div className="grid gap-4" role="status" aria-label="Loading fresher roles">
            <p className="flex items-center gap-2 px-1 text-sm font-medium text-muted">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Finding your next opportunity...
            </p>
            {Array.from({ length: 3 }, (_, index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 px-5 py-14 text-center">
            <p className="text-sm text-muted">{loadError}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => setLoadAttempt((attempt) => attempt + 1)}
            >
              Try again
            </Button>
          </div>
        ) : filteredJobs.length ? (
          <div className="grid gap-3">
            {pageJobs.map((job, index) => (
              <JobCard
                key={`${job.id}-${job.company}-${job.title}`}
                job={job}
                index={index}
                applied={Boolean(applications[job.id])}
                onApply={setSelectedJob}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 px-5 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff2ed] text-muted">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-ink">No roles found this time</h3>
            <p className="mt-1 text-sm text-muted">
              Try a different search or open up the city filter.
            </p>
            <Button variant="outline" size="sm" className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}

        {!isLoading && !loadError && filteredJobs.length > 0 && (
          <nav
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
            aria-label="Job feed pagination"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="px-3"
              disabled={visiblePage === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            {firstVisiblePage > 1 && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label="Page 1"
                  onClick={() => setPage(1)}
                  className="h-9 min-w-9 px-2.5"
                >
                  1
                </Button>
                <span aria-hidden="true" className="px-1 text-muted">…</span>
              </>
            )}
            {pageButtons.map((pageNumber) => (
              <Button
                key={pageNumber}
                type="button"
                size="sm"
                variant={pageNumber === visiblePage ? "default" : "ghost"}
                aria-current={pageNumber === visiblePage ? "page" : undefined}
                aria-label={`Page ${pageNumber}`}
                onClick={() => setPage(pageNumber)}
                className="h-9 min-w-9 px-2.5"
              >
                {pageNumber}
              </Button>
            ))}
            {pageButtons[pageButtons.length - 1] < totalPages && (
              <>
                <span aria-hidden="true" className="px-1 text-muted">…</span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={`Page ${totalPages}`}
                  onClick={() => setPage(totalPages)}
                  className="h-9 min-w-9 px-2.5"
                >
                  {totalPages}
                </Button>
              </>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="px-3"
              disabled={visiblePage === totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </nav>
        )}

        <p className="mt-8 text-center text-xs text-muted">
          Take your time. The right first step is worth finding.
        </p>
      </section>
      <ApplicationDialog
        key={selectedJob?.id ?? "closed"}
        job={selectedJob}
        onOpenChange={(open) => {
          if (!open) setSelectedJob(null);
        }}
        onSubmit={saveApplication}
      />
    </main>
  );
}

export default App;
