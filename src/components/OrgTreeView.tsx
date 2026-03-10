import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Users,
  User,
  Building2,
  Search,
  Eye,
  Shield,
} from "lucide-react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Team {
  id: string;
  name: string;
  lead: string;
  memberCount: number;
  members: TeamMember[];
  visibility: "personal" | "team";
}

interface Organization {
  id: string;
  name: string;
  teams: Team[];
  totalMembers: number;
}

// Mock organization data
const mockOrganization: Organization = {
  id: "org-1",
  name: "Ablefield Organization",
  totalMembers: 38,
  teams: [
    {
      id: "team-1",
      name: "Healthcare Compliance",
      lead: "Michael Chen",
      memberCount: 12,
      visibility: "team",
      members: [
        {
          id: "user-1",
          name: "Sarah Johnson",
          email: "sarah.johnson@ablefield.com",
          role: "Super Admin",
        },
        {
          id: "user-2",
          name: "Michael Chen",
          email: "michael.chen@ablefield.com",
          role: "Team Lead",
        },
        {
          id: "user-3",
          name: "Emily Rodriguez",
          email: "emily.rodriguez@ablefield.com",
          role: "Compliance Officer",
        },
        {
          id: "user-7",
          name: "Rachel Green",
          email: "rachel.green@ablefield.com",
          role: "Team Member",
        },
      ],
    },
    {
      id: "team-2",
      name: "Financial Services",
      lead: "David Kim",
      memberCount: 8,
      visibility: "personal",
      members: [
        {
          id: "user-6",
          name: "David Kim",
          email: "david.kim@ablefield.com",
          role: "Auditor",
        },
        {
          id: "user-5",
          name: "Lisa Anderson",
          email: "lisa.anderson@ablefield.com",
          role: "Billing Admin",
        },
      ],
    },
    {
      id: "team-3",
      name: "Engineering Team",
      lead: "James Wilson",
      memberCount: 10,
      visibility: "team",
      members: [
        {
          id: "user-4",
          name: "James Wilson",
          email: "james.wilson@ablefield.com",
          role: "Developer",
        },
      ],
    },
    {
      id: "team-4",
      name: "Product Team",
      lead: "Sarah Johnson",
      memberCount: 8,
      visibility: "team",
      members: [],
    },
  ],
};

export default function OrgTreeView() {
  const [organization] = useState<Organization>(mockOrganization);
  const [expandedTeams, setExpandedTeams] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTeam = (teamId: string) => {
    if (expandedTeams.includes(teamId)) {
      setExpandedTeams(expandedTeams.filter((id) => id !== teamId));
    } else {
      setExpandedTeams([...expandedTeams, teamId]);
    }
  };

  const expandAll = () => {
    setExpandedTeams(organization.teams.map((t) => t.id));
  };

  const collapseAll = () => {
    setExpandedTeams([]);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Filter teams and members based on search
  const filteredTeams = organization.teams.filter((team) => {
    const matchesTeamName = team.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesMemberName = team.members.some((member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return matchesTeamName || matchesMemberName;
  });

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2'>
            Organization Structure
          </h1>
          <p className='text-gray-600 dark:text-gray-400'>
            Hierarchical view of your organization, teams, and members
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={expandAll}
            aria-label='Expand All'
          >
            Expand All
          </Button>
          <Button
            variant='outline'
            size='sm'
            onClick={collapseAll}
            aria-label='Collapse All'
          >
            Collapse All
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
          <Input
            placeholder='Search teams or members...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10'
          />
        </div>
      </Card>

      {/* Tree View */}
      <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='space-y-3'>
          {/* Organization Root */}
          <div className='flex items-center gap-3 p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
            <Building2 className='h-6 w-6 text-brand-teal' />
            <div className='flex-1'>
              <h3 className='font-semibold text-brand-blue dark:text-white'>
                {organization.name}
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                {organization.teams.length} teams • {organization.totalMembers}{" "}
                total members
              </p>
            </div>
          </div>

          {/* Teams */}
          <div className='pl-6 space-y-2'>
            {filteredTeams.length === 0 ? (
              <div className='text-center py-8 text-gray-600 dark:text-gray-400'>
                No teams found matching your search
              </div>
            ) : (
              filteredTeams.map((team) => {
                const isExpanded = expandedTeams.includes(team.id);
                const filteredMembers = searchQuery
                  ? team.members.filter((member) =>
                      member.name
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase())
                    )
                  : team.members;

                return (
                  <div key={team.id} className='space-y-2'>
                    {/* Team Node */}
                    <div
                      className='flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.235_0_0)] cursor-pointer transition-colors'
                      onClick={() => toggleTeam(team.id)}
                    >
                      <button
                        className='text-gray-400 hover:text-brand-teal'
                        aria-label='Toggle Team'
                      >
                        {isExpanded ? (
                          <ChevronDown className='h-5 w-5' />
                        ) : (
                          <ChevronRight className='h-5 w-5' />
                        )}
                      </button>
                      <Users className='h-5 w-5 text-blue-600 dark:text-blue-400' />
                      <div className='flex-1'>
                        <div className='flex items-center gap-2'>
                          <h4 className='font-medium text-brand-blue dark:text-white'>
                            {team.name}
                          </h4>
                          <Badge
                            variant='outline'
                            className='text-xs bg-gray-100 dark:bg-gray-800'
                          >
                            {team.memberCount} members
                          </Badge>
                        </div>
                        <p className='text-sm text-gray-600 dark:text-gray-400'>
                          Led by {team.lead} •{" "}
                          <span className='inline-flex items-center gap-1'>
                            {team.visibility === "team" ? (
                              <>
                                <Eye className='h-3 w-3' />
                                Team Dashboard
                              </>
                            ) : (
                              <>
                                <Shield className='h-3 w-3' />
                                Personal Dashboard
                              </>
                            )}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Team Members */}
                    {isExpanded && (
                      <div className='pl-12 space-y-2'>
                        {filteredMembers.length === 0 ? (
                          <div className='text-sm text-gray-600 dark:text-gray-400 py-2'>
                            {searchQuery
                              ? "No members match your search"
                              : "No members added yet"}
                          </div>
                        ) : (
                          filteredMembers.map((member) => (
                            <div
                              key={member.id}
                              className='flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50 dark:bg-[oklch(0.235_0_0)]'
                            >
                              <User className='h-4 w-4 text-gray-400' />
                              <Avatar className='w-8 h-8'>
                                <AvatarFallback className='bg-brand-teal text-white text-xs'>
                                  {getInitials(member.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className='flex-1'>
                                <p className='text-sm font-medium text-brand-blue dark:text-white'>
                                  {member.name}
                                </p>
                                <p className='text-xs text-gray-600 dark:text-gray-400'>
                                  {member.email}
                                </p>
                              </div>
                              <Badge
                                variant='outline'
                                className='text-xs bg-white dark:bg-[oklch(0.205_0_0)]'
                              >
                                {member.role}
                              </Badge>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Card>

      {/* Legend */}
      <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-blue-50 dark:bg-blue-900/20'>
        <div className='flex items-start gap-2'>
          <Building2 className='h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5' />
          <div className='text-sm text-blue-800 dark:text-blue-200'>
            <strong>Hierarchy Structure:</strong>
            <ul className='list-disc list-inside mt-2 space-y-1'>
              <li>
                <strong>Organization</strong> - Root level containing all teams
              </li>
              <li>
                <strong>Teams</strong> - Groups with assigned members and team
                leads
              </li>
              <li>
                <strong>Members</strong> - Individual users within teams
              </li>
            </ul>
            <p className='mt-2'>
              Click on a team to expand/collapse and view its members.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
