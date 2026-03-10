import { useState } from "react";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Upload } from "lucide-react";

export function JawsImportSection() {
  const [jawsChecked, setJawsChecked] = useState(false);

  const handleFileSelect = () => {
    // Mock file selection
    console.log("File selection triggered");
  };

  return (
    <div className='border rounded-lg p-6 bg-card'>
      <div className='space-y-4'>
        {/* Checkbox */}
        <div className='flex items-center space-x-2'>
          <Checkbox
            id='jaws-import-check'
            checked={jawsChecked}
            onCheckedChange={(checked: boolean) => setJawsChecked(checked)}
          />
          <Label htmlFor='jaws-import-check' className='cursor-pointer'>
            JAWS Inspect was used — import a report
          </Label>
        </div>

        {/* Upload Area - Only shows when checkbox is checked */}
        {jawsChecked && (
          <div className='border-2 border-dashed rounded-lg p-8 text-center bg-muted/20'>
            <Upload className='w-12 h-12 mx-auto mb-4 text-brand-teal' />
            <h4 className='text-brand-blue mb-2'>Upload JAWS Inspect Report</h4>
            <p className='text-sm text-muted-foreground mb-4'>
              Drag and drop your file here, or click to browse
            </p>
            <p className='text-xs text-muted-foreground mb-4'>
              Supported formats: CSV, Excel (.xlsx), JSON
            </p>
            <Button
              onClick={handleFileSelect}
              variant='outline'
              className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
            >
              <Upload className='w-4 h-4 mr-2' />
              Select File
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
