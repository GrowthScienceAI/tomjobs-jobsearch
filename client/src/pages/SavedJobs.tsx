import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MapPin, Building2, DollarSign, Calendar, ExternalLink, Trash2, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function SavedJobs() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();

  const { data: savedJobs, isLoading } = trpc.savedJobs.list.useQuery(undefined, {
    enabled: !!user,
  });

  const unsaveMutation = trpc.savedJobs.unsave.useMutation({
    onMutate: async ({ jobId }) => {
      // Cancel outgoing refetches
      await utils.savedJobs.list.cancel();

      // Snapshot the previous value
      const previousSavedJobs = utils.savedJobs.list.getData();

      // Optimistically update to remove the job
      utils.savedJobs.list.setData(undefined, (old) =>
        old?.filter((sj) => sj.jobId !== jobId)
      );

      return { previousSavedJobs };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousSavedJobs) {
        utils.savedJobs.list.setData(undefined, context.previousSavedJobs);
      }
      toast.error(`Failed to unsave job: ${err.message}`);
    },
    onSuccess: () => {
      toast.success("Job removed from saved list");
    },
    onSettled: () => {
      utils.savedJobs.list.invalidate();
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

  const handleUnsave = (jobId: number) => {
    unsaveMutation.mutate({ jobId });
  };

  const handleApply = (savedJob: any) => {
    if (savedJob.job) {
      trackApplicationMutation.mutate({
        jobData: savedJob.job,
        status: "applied",
        notes: undefined,
      });
      window.open(savedJob.job.applicationUrl, "_blank");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container py-16">
          <Card className="max-w-md mx-auto">
            <CardContent className="pt-6 text-center">
              <Bookmark className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Sign in to view saved jobs
              </h3>
              <p className="text-slate-600 mb-6">
                Create an account to save jobs and track your applications
              </p>
              <Button asChild size="lg">
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Saved Jobs</h1>
          <p className="text-lg text-slate-600">
            Jobs you've bookmarked for later review
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-slate-600">Loading saved jobs...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && savedJobs && savedJobs.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center">
              <Bookmark className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No saved jobs yet
              </h3>
              <p className="text-slate-600 mb-6">
                Start searching for jobs and save the ones you're interested in
              </p>
              <Button asChild>
                <a href="/">Search Jobs</a>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Saved Jobs List */}
        {savedJobs && savedJobs.length > 0 && (
          <div className="grid gap-4">
            {savedJobs.map((savedJob) => {
              const job = savedJob.job;
              if (!job) return null;

              return (
                <Card key={savedJob.id} className="hover:shadow-lg transition-shadow">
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
                        {job.isRemote === 1 && (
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
                        {savedJob.createdAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Saved {new Date(savedJob.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Notes */}
                      {savedJob.notes && (
                        <div className="bg-slate-50 p-3 rounded-md">
                          <p className="text-sm text-slate-700">{savedJob.notes}</p>
                        </div>
                      )}

                      {/* Description */}
                      <p className="text-sm text-slate-700 line-clamp-3">
                        {job.description}
                      </p>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => handleApply(savedJob)}
                          className="flex-1"
                          size="lg"
                        >
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Apply Now
                        </Button>
                        <Button
                          onClick={() => handleUnsave(job.id)}
                          variant="outline"
                          size="lg"
                          disabled={unsaveMutation.isPending}
                        >
                          {unsaveMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
