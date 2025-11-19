import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MapPin, Building2, DollarSign, Calendar, ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_COLORS: Record<string, string> = {
  applied: "bg-blue-100 text-blue-800",
  interviewing: "bg-purple-100 text-purple-800",
  offered: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  withdrawn: "bg-gray-100 text-gray-800",
};

const STATUS_LABELS: Record<string, string> = {
  applied: "Applied",
  interviewing: "Interviewing",
  offered: "Offered",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export default function Applications() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();

  const { data: applications, isLoading } = trpc.applications.list.useQuery(undefined, {
    enabled: !!user,
  });

  const updateStatusMutation = trpc.applications.updateStatus.useMutation({
    onMutate: async ({ applicationId, status }) => {
      await utils.applications.list.cancel();
      const previousApplications = utils.applications.list.getData();

      utils.applications.list.setData(undefined, (old) =>
        old?.map((app) =>
          app.id === applicationId ? { ...app, status } : app
        )
      );

      return { previousApplications };
    },
    onError: (err, variables, context) => {
      if (context?.previousApplications) {
        utils.applications.list.setData(undefined, context.previousApplications);
      }
      toast.error(`Failed to update status: ${err.message}`);
    },
    onSuccess: () => {
      toast.success("Application status updated");
    },
    onSettled: () => {
      utils.applications.list.invalidate();
    },
  });

  const handleStatusChange = (applicationId: number, newStatus: string) => {
    updateStatusMutation.mutate({
      applicationId,
      status: newStatus,
      notes: undefined,
    });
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
              <FileText className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Sign in to track applications
              </h3>
              <p className="text-slate-600 mb-6">
                Create an account to track your job applications and their status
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

  // Group applications by status
  const groupedApplications = applications?.reduce((acc, app) => {
    const status = app.status || "applied";
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(app);
    return acc;
  }, {} as Record<string, typeof applications>);

  const statusOrder = ["applied", "interviewing", "offered", "rejected", "withdrawn"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Applications</h1>
          <p className="text-lg text-slate-600">
            Track the status of your job applications
          </p>
        </div>

        {/* Stats */}
        {applications && applications.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {statusOrder.map((status) => {
              const count = groupedApplications?.[status]?.length || 0;
              return (
                <Card key={status}>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-slate-900">{count}</p>
                      <p className="text-sm text-slate-600 mt-1">
                        {STATUS_LABELS[status]}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-slate-600">Loading applications...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && applications && applications.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center">
              <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No applications yet
              </h3>
              <p className="text-slate-600 mb-6">
                Start applying to jobs and track your progress here
              </p>
              <Button asChild>
                <a href="/">Search Jobs</a>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Applications List */}
        {applications && applications.length > 0 && (
          <div className="grid gap-4">
            {applications.map((application) => {
              const job = application.job;
              if (!job) return null;

              const status = application.status || "applied";

              return (
                <Card key={application.id} className="hover:shadow-lg transition-shadow">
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
                        <Badge
                          className={STATUS_COLORS[status] || "bg-gray-100 text-gray-800"}
                        >
                          {STATUS_LABELS[status]}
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
                        {application.appliedDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Applied {new Date(application.appliedDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Notes */}
                      {application.notes && (
                        <div className="bg-slate-50 p-3 rounded-md">
                          <p className="text-sm text-slate-700">{application.notes}</p>
                        </div>
                      )}

                      {/* Description */}
                      <p className="text-sm text-slate-700 line-clamp-2">
                        {job.description}
                      </p>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <div className="flex-1">
                          <Select
                            value={status}
                            onValueChange={(newStatus) =>
                              handleStatusChange(application.id, newStatus)
                            }
                          >
                            <SelectTrigger className="h-11">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {statusOrder.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {STATUS_LABELS[s]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          onClick={() => window.open(job.applicationUrl, "_blank")}
                          variant="outline"
                          size="lg"
                        >
                          <ExternalLink className="h-4 w-4" />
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
