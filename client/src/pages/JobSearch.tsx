import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search as SearchIcon, MapPin, Building2, DollarSign, Calendar, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function JobSearch() {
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

  const handleSearch = () => {
    if (!query.trim()) {
      toast.error("Please enter a job title or keyword");
      return;
    }
    setHasSearched(true);
    refetch();
  };

  const handleApply = (job: any) => {
    window.open(job.applicationUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">Unified Job Search</h1>
          <p className="text-xl text-slate-600">
            Search across multiple job boards in one place
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                placeholder="Job title, keywords, or company"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="md:col-span-1"
              />
              <Input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Select value={workArrangement} onValueChange={setWorkArrangement}>
                <SelectTrigger>
                  <SelectValue placeholder="Work arrangement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleSearch} size="lg" className="w-full">
                <SearchIcon className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-slate-600">Searching across multiple job boards...</p>
          </div>
        )}

        {/* Empty State - Before Search */}
        {!hasSearched && !isLoading && (
          <Card className="py-16">
            <CardContent className="text-center">
              <SearchIcon className="h-16 w-16 text-primary mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-slate-900 mb-3">
                Start Your Job Search
              </h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Enter keywords and location to search across multiple job
                boards including LinkedIn, Indeed, Glassdoor, ZipRecruiter, and more
              </p>
              <div className="flex justify-center gap-8 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <Badge variant="secondary">60+ Job Boards</Badge>
                </span>
                <span className="flex items-center gap-2">
                  <Badge variant="secondary">Real-time Results</Badge>
                </span>
                <span className="flex items-center gap-2">
                  <Badge variant="secondary">Direct Application Links</Badge>
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State - No Results */}
        {hasSearched && !isLoading && searchResults && searchResults.jobs.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center">
              <SearchIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No jobs found
              </h3>
              <p className="text-slate-600">
                Try adjusting your search criteria or keywords
              </p>
            </CardContent>
          </Card>
        )}

        {/* Search Results */}
        {searchResults && searchResults.jobs.length > 0 && (
          <>
            {/* Results Summary */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-slate-600">
                Found <span className="font-semibold text-slate-900">{searchResults.totalResults}</span> jobs
                {searchResults.boardsSearched > 0 && (
                  <span> from {searchResults.boardsSearched} source{searchResults.boardsSearched > 1 ? 's' : ''}</span>
                )}
              </p>
              {searchResults.executionTimeMs && (
                <p className="text-sm text-slate-500">
                  Search completed in {(searchResults.executionTimeMs / 1000).toFixed(2)}s
                </p>
              )}
            </div>

            {/* Job Listings */}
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
                          {job.sourceBoard === "adzuna" ? "Adzuna" : job.sourceBoard || "JSearch"}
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
                            Posted {new Date(job.postedDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      {job.description && (
                        <p className="text-sm text-slate-700 line-clamp-3">
                          {job.description}
                        </p>
                      )}

                      {/* Apply Button */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => handleApply(job)}
                          className="flex-1"
                          size="lg"
                        >
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
