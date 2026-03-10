import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ChevronDown, Layers, Check } from "lucide-react";
import { Badge } from "./ui/badge";

export function BillingVersionSwitcher() {
  const navigate = useNavigate();
  const location = useLocation();

  const isV1 =
    location.pathname === "/billing" ||
    location.pathname === "/settings/billing";
  const isV2 = location.pathname === "/billing-v2";

  const handleVersionSwitch = (version: "v1" | "v2") => {
    if (version === "v1") {
      navigate("/billing");
    } else {
      navigate("/billing-v2");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          className='gap-2 border-brand-blue/30 text-brand-blue hover:bg-brand-blue/5'
          aria-label='Compare Billing UX Versions'
        >
          <Layers className='w-4 h-4' />
          {isV2 ? "V2 - Improved" : "V1 - Current"}
          <ChevronDown className='w-4 h-4 ml-1' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[280px]'>
        <DropdownMenuLabel>Compare Billing UX Versions</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => handleVersionSwitch("v1")}
          className='cursor-pointer'
          aria-label='Version 1 (Current)'
        >
          <div className='flex items-center justify-between w-full'>
            <div className='flex flex-col'>
              <div className='flex items-center gap-2'>
                <span className='font-medium'>Version 1 (Current)</span>
                {isV1 && <Check className='w-4 h-4 text-brand-teal' />}
              </div>
              <span className='text-xs text-muted-foreground mt-1'>
                6 tabs with nested navigation
              </span>
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleVersionSwitch("v2")}
          className='cursor-pointer'
          aria-label='Version 2 (Improved)'
        >
          <div className='flex items-center justify-between w-full'>
            <div className='flex flex-col'>
              <div className='flex items-center gap-2'>
                <span className='font-medium'>Version 2 (Improved)</span>
                {isV2 && <Check className='w-4 h-4 text-brand-teal' />}
                <Badge className='bg-brand-teal text-white text-xs px-1.5 py-0'>
                  New
                </Badge>
              </div>
              <span className='text-xs text-muted-foreground mt-1'>
                3 tabs, task-based dashboard
              </span>
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className='px-2 py-2 text-xs text-muted-foreground'>
          <p className='mb-1'>
            <strong>V2 Improvements:</strong>
          </p>
          <ul className='list-disc list-inside space-y-0.5 ml-1'>
            <li>60% fewer clicks to purchase</li>
            <li>Dashboard-style overview</li>
            <li>Simplified content</li>
            <li>Better mobile experience</li>
          </ul>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
