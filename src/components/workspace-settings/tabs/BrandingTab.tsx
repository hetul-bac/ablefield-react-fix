import { useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Palette, Upload as UploadIcon, X } from "lucide-react";
import { showErrorToast, showSuccessToast } from "../../../lib/toast-notifications";

interface BrandingTabProps {
  brandName: string;
  brandLogo: string | null;
  isUpdatingBranding: boolean;
  onBrandNameChange: (value: string) => void;
  onBrandLogoChange: (logo: string | null) => void;
  onUpdateBranding: (e: React.FormEvent) => void;
}

export function BrandingTab({
  brandName,
  brandLogo,
  isUpdatingBranding,
  onBrandNameChange,
  onBrandLogoChange,
  onUpdateBranding,
}: BrandingTabProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showErrorToast("Please upload an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showErrorToast("Image size must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onBrandLogoChange(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    onBrandLogoChange(null);
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
          <Palette className='w-5 h-5' />
          Report Customization
        </CardTitle>
        <CardDescription>
          Customize downloaded reports with your brand logo and name
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onUpdateBranding} className='space-y-6'>
          <div className='space-y-2'>
            <Label
              htmlFor='brand-name'
              className='text-brand-blue dark:text-white'
            >
              Brand Name
            </Label>
            <Input
              id='brand-name'
              type='text'
              value={brandName}
              onChange={(e) => onBrandNameChange(e.target.value)}
              placeholder='Enter your brand or company name'
              disabled={isUpdatingBranding}
            />
            <p className='text-xs text-muted-foreground'>
              This name will appear on all downloaded reports
            </p>
          </div>

          <div className='space-y-2'>
            <Label
              htmlFor='brand-logo'
              className='text-brand-blue dark:text-white'
            >
              Brand Logo
            </Label>

            {brandLogo ? (
              <div className='relative inline-block'>
                <div className='w-32 h-32 border-2 border-dashed border-border rounded-lg overflow-hidden bg-muted/20'>
                  <img
                    src={brandLogo}
                    alt='Brand logo preview'
                    className='w-full h-full object-contain p-2'
                  />
                </div>
                <Button
                  type='button'
                  variant='destructive'
                  size='sm'
                  onClick={handleRemoveLogo}
                  className='absolute -top-2 -right-2 h-6 w-6 rounded-full p-0'
                >
                  <X className='w-4 h-4' />
                </Button>
              </div>
            ) : (
              <div
                onClick={() => logoInputRef.current?.click()}
                className='w-full border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-brand-teal/60 transition-all bg-muted/20'
              >
                <div className='mx-auto w-12 h-12 bg-brand-teal/10 rounded-full flex items-center justify-center mb-3'>
                  <UploadIcon className='w-6 h-6 text-brand-teal' />
                </div>
                <p className='text-sm text-brand-blue dark:text-white mb-1'>
                  Click to upload logo
                </p>
                <p className='text-xs text-muted-foreground'>
                  PNG, JPG, SVG (max 2MB)
                </p>
              </div>
            )}

            <input
              ref={logoInputRef}
              id='brand-logo'
              type='file'
              accept='image/*'
              onChange={handleLogoUpload}
              className='hidden'
              disabled={isUpdatingBranding}
            />

            <p className='text-xs text-muted-foreground'>
              Your logo will appear in the header of downloaded reports
            </p>
          </div>

          <div className='flex justify-end'>
            <Button
              type='submit'
              disabled={isUpdatingBranding}
              className='bg-brand-teal hover:bg-brand-teal/90 text-white'
            >
              {isUpdatingBranding ? "Saving..." : "Save Branding"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

