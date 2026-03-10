import { useNavigate } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { Breadcrumb } from "../Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Award, Download, Share2, ExternalLink, Calendar, CheckCircle2 } from "lucide-react";
import { showSuccessToast } from "../../lib/toast-notifications";

const certificates = [
  {
    id: "1",
    title: "WCAG 2.1 Fundamentals",
    courseId: "wcag-fundamentals",
    issuedDate: "November 2, 2024",
    completionDate: "November 2, 2024",
    instructor: "Michael Rodriguez",
    credentialId: "ABLE-WCAG-2024-001234",
    skills: ["WCAG 2.1", "Accessibility Principles", "Compliance Testing", "Best Practices"],
  },
  {
    id: "2",
    title: "Getting Started with Ablefield",
    courseId: "getting-started",
    issuedDate: "October 28, 2024",
    completionDate: "October 28, 2024",
    instructor: "Sarah Chen",
    credentialId: "ABLE-START-2024-001187",
    skills: ["Platform Navigation", "Scan Configuration", "Results Interpretation", "Report Generation"],
  },
];

export function CertificatesPage() {
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: "Academy", href: "/academy" },
    { label: "Certificates" },
  ];

  const handleDownload = (certTitle: string) => {
    showSuccessToast(`Downloading certificate: ${certTitle}`);
  };

  const handleShare = (certTitle: string) => {
    showSuccessToast(`Share link copied to clipboard!`);
  };

  const handleViewCourse = (courseId: string) => {
    navigate(`/academy/course/${courseId}`);
  };

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title="My Certificates"
        description="Your earned certificates and achievements"
        icon={<Award className="w-8 h-8 text-brand-blue" />}
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto space-y-6">
          
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Total Certificates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-brand-blue" />
                  <span className="text-3xl">{certificates.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Courses Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-3xl">{certificates.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-muted-foreground">Skills Acquired</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-3xl">8</span>
                  <span className="text-muted-foreground">skills</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Certificates List */}
          <div className="space-y-4">
            {certificates.map((cert) => (
              <Card key={cert.id} className="overflow-hidden">
                <div className="grid md:grid-cols-[200px_1fr] gap-6">
                  {/* Certificate Preview */}
                  <div className="bg-gradient-to-br from-brand-blue/10 to-brand-teal/10 p-8 flex items-center justify-center border-r">
                    <div className="text-center">
                      <Award className="w-20 h-20 text-brand-blue mx-auto mb-3" />
                      <Badge className="bg-brand-blue text-white">Verified</Badge>
                    </div>
                  </div>

                  {/* Certificate Details */}
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl text-brand-blue mb-2">{cert.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          Instructor: {cert.instructor}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Issued: {cert.issuedDate}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span>Completed: {cert.completionDate}</span>
                          </div>
                        </div>
                        <div className="mb-4">
                          <p className="text-xs text-muted-foreground mb-2">Credential ID:</p>
                          <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                            {cert.credentialId}
                          </code>
                        </div>
                        <div>
                          <p className="text-sm mb-2">Skills Demonstrated:</p>
                          <div className="flex flex-wrap gap-2">
                            {cert.skills.map((skill, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t">
                      <Button
                        onClick={() => handleDownload(cert.title)}
                        className="bg-brand-blue hover:bg-brand-blue/90 text-white"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleShare(cert.title)}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleViewCourse(cert.courseId)}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Course
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State (if no certificates) */}
          {certificates.length === 0 && (
            <Card className="p-12">
              <div className="text-center">
                <Award className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl mb-2">No Certificates Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Complete courses to earn certificates and showcase your skills
                </p>
                <Button
                  onClick={() => navigate("/academy")}
                  className="bg-brand-blue hover:bg-brand-blue/90 text-white"
                >
                  Browse Courses
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
