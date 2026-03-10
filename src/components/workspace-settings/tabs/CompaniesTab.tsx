import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Search, Plus } from "lucide-react";
import { CompanyTable } from "../components/CompanyTable";
import { Company } from "../../../types/api";

interface CompaniesTabProps {
  companies: Company[];
  filteredCompanies: Company[];
  companySearchQuery: string;
  companyStatusFilter: "All" | "Active" | "Inactive";
  isLoadingCompanies: boolean;
  companiesError?: Error | null;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (status: "All" | "Active" | "Inactive") => void;
  onCreateClick: () => void;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  onRetry?: () => void;
}

export function CompaniesTab({
  companies,
  filteredCompanies,
  companySearchQuery,
  companyStatusFilter,
  isLoadingCompanies,
  companiesError,
  onSearchChange,
  onStatusFilterChange,
  onCreateClick,
  onEdit,
  onDelete,
  onRetry,
}: CompaniesTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search companies..."
            value={companySearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={companyStatusFilter === "All" ? "default" : "outline"}
            size="sm"
            onClick={() => onStatusFilterChange("All")}
            className={
              companyStatusFilter === "All"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
          >
            All
          </Button>
          <Button
            variant={companyStatusFilter === "Active" ? "default" : "outline"}
            size="sm"
            onClick={() => onStatusFilterChange("Active")}
            className={
              companyStatusFilter === "Active"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
          >
            Active
          </Button>
          <Button
            variant={companyStatusFilter === "Inactive" ? "default" : "outline"}
            size="sm"
            onClick={() => onStatusFilterChange("Inactive")}
            className={
              companyStatusFilter === "Inactive"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
          >
            Inactive
          </Button>
        </div>
        <Button
          onClick={onCreateClick}
          className="bg-brand-blue hover:bg-brand-blue/90 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Company
        </Button>
      </div>

      <div className="rounded-md border">
        <CompanyTable
          companies={filteredCompanies}
          isLoading={isLoadingCompanies}
          error={companiesError}
          onRetry={onRetry}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>

      {!isLoadingCompanies &&
        !companiesError &&
        filteredCompanies.length > 0 && (
          <div className="text-sm text-muted-foreground">
            Showing {filteredCompanies.length} of {companies.length} companies
          </div>
        )}
    </div>
  );
}
