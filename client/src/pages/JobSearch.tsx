import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, MapPin, Building2, DollarSign, Calendar, ExternalLink, Bookmark, CheckCircle } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function JobSearch() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [workArrangement, setWorkArrangement] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const { data: searchResults, isLoading, refetch } = trpc.jobs.search.useQuery(
    {
      query,
      location: location || undefined,
      category: category || undefined,
      experienceLevel: undefined,
      workArrangement: workArrangement || undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      postedWithin: undefined,
      page: undefined,
    },
    {
      enabled: false, // Don't auto-fetch on mount
    }
  );

  const saveJobMutation = trpc.savedJobs.save.useMutation({
    onSuccess: () => {
      toast.success("Job saved successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to save job: ${error.message}`);
    },
  });

  const trackApplicationMutation = trpc.applications.create.useMutation({
    onSuccess: () => {
      toast.success("Application tracked successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to track application: ${error.message}`);
    },
  });

  const handleSearch = () => {
    if (!query.trim()) {
      toast.error("Please enter a search query");
      return;
    }
    setHasSearched(true);
    refetch();
  };

  const handleSaveJob = (job: any) => {
    if (!user) {
      toast.error("Please log in to save jobs");
      return;
    }

    saveJobMutation.mutate({
      jobData: job,
      notes: undefined,
    });
  };

  const handleApply = (job: any) => {
    if (user) {
      trackApplicationMutation.mutate({
        jobData: job,
        status: "applied",
        notes: undefined,
      });
    }
    // Open application URL in new tab
    window.open(job.applicationUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Unified Job Search
          </h1>
          <p className="text-lg text-slate-600">
            Search across multiple job boards in one place
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <Input
                  placeholder="Job title, keywords, or company"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="h-11"
                />
              </div>
              <div>
                <Input
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="h-11"
                />
              </div>
              <div>
                <Select value={workArrangement} onValueChange={setWorkArrangement}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Work arrangement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="w-full h-11"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Search
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Results Stats */}
        {hasSearched && searchResults && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Found <span className="font-semibold">{searchResults.jobs.length}</span> jobs
              {searchResults.boardsSearched > 0 && (
                <> from <span className="font-semibold">{searchResults.boardsSearched}</span> sources</>
              )}
              {searchResults.executionTimeMs && (
                <> in <span className="font-semibold">{(searchResults.executionTimeMs / 1000).toFixed(2)}s</span></>
              )}
            </p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-slate-600">Searching job boards...</p>
          </div>
        )}

        {/* Empty State */}
        {hasSearched && !isLoading && searchResults && searchResults.jobs.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center">
              <Search className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No jobs found
              </h3>
              <p className="text-slate-600">
                Try adjusting your search criteria or using different keywords
              </p>
            </CardContent>
          </Card>
        )}

        {/* Job Results */}
        {searchResults && searchResults.jobs.length > 0 && (
          <div className="grid gap-4">
            {searchResults.jobs.map((job, index) => (
              <Card key={`${job.externalId}-${index}`} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{job.title}</CardTitle>
                      <CardDescription className="flex flex-wrap gap-3 text-base">
                        <span className="flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          {job.company}
                        </span>
                        {job.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {job.location}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Badge variant="secondary" className="whitespace-nowrap">
                        {job.sourceBoard === "adzuna" ? "Adzuna" : "Google Jobs"}
                      </Badge>
                      {job.isRemote && (
                        <Badge variant="outline" className="whitespace-nowrap">
                          Remote
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Salary and Date */}
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                      {(job.salaryMin || job.salaryMax) && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {job.salaryMin && job.salaryMax
                            ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                            : job.salaryMin
                            ? `$${job.salaryMin.toLocaleString()}+`
                            : `Up to $${job.salaryMax?.toLocaleString()}`}
                        </span>
                      )}
                      {job.postedDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(job.postedDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-slate-700 line-clamp-3">
                      {job.description}
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={() => handleApply(job)}
                        className="flex-1"
                        size="lg"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Apply Now
                      </Button>
                      {user && (
                        <Button
                          onClick={() => handleSaveJob(job)}
                          variant="outline"
                          size="lg"
                          disabled={saveJobMutation.isPending}
                        >
                          {saveJobMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Initial State */}
        {!hasSearched && !isLoading && (
          <Card className="py-12">
            <CardContent className="text-center">
              <Search className="h-16 w-16 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Start Your Job Search
              </h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Enter keywords and location to search across multiple job boards including
                Adzuna and Google Jobs
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="secondary">60+ Job Boards</Badge>
                <Badge variant="secondary">Real-time Results</Badge>
                <Badge variant="secondary">Direct Application Links</Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
