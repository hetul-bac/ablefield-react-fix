import React, { useState, useEffect } from 'react';
import { Settings, Shield, Bell, BarChart3, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Separator } from '../ui/separator';
import { toast } from 'sonner@2.0.3';

interface ConsentSettings {
  analytics: boolean;
  emailUpdates: boolean;
  marketingEmails: boolean;
  dataRetention30Days: boolean;
}

const DEFAULT_CONSENT: ConsentSettings = {
  analytics: false,
  emailUpdates: true,
  marketingEmails: false,
  dataRetention30Days: false,
};

export function ConsentManager() {
  const [open, setOpen] = useState(false);
  const [consents, setConsents] = useState<ConsentSettings>(DEFAULT_CONSENT);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Load saved consent settings
    const saved = localStorage.getItem('user-consents');
    if (saved) {
      try {
        setConsents(JSON.parse(saved));
      } catch (error) {
        console.error('Failed to parse saved consents:', error);
      }
    }
  }, []);

  const handleToggle = (key: keyof ConsentSettings) => {
    setConsents(prev => ({ ...prev, [key]: !prev[key] }));
    setHasChanges(true);
  };

  const handleSave = () => {
    localStorage.setItem('user-consents', JSON.stringify(consents));
    setHasChanges(false);
    toast.success('Privacy preferences saved', {
      description: 'Your consent settings have been updated',
    });
    setOpen(false);
  };

  const handleReset = () => {
    setConsents(DEFAULT_CONSENT);
    setHasChanges(true);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Privacy Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-blue" />
            Privacy & Consent Settings
          </DialogTitle>
          <DialogDescription>
            Manage how we use your data and communicate with you. We respect your privacy choices.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Analytics Consent */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-gray-600" />
                  <Label htmlFor="analytics" className="text-base cursor-pointer">
                    Anonymous Usage Analytics
                  </Label>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Help us improve by sharing anonymous usage data. This includes page views, 
                  feature usage, and performance metrics. No personal data is collected.
                </p>
              </div>
              <Switch
                id="analytics"
                checked={consents.analytics}
                onCheckedChange={() => handleToggle('analytics')}
              />
            </div>
          </div>

          <Separator />

          {/* Email Updates */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-gray-600" />
                  <Label htmlFor="emailUpdates" className="text-base cursor-pointer">
                    Product Updates & Features
                  </Label>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Receive emails about new features, improvements, and important product announcements.
                  We'll only send important updates (max 2-3 times per month).
                </p>
              </div>
              <Switch
                id="emailUpdates"
                checked={consents.emailUpdates}
                onCheckedChange={() => handleToggle('emailUpdates')}
              />
            </div>
          </div>

          <Separator />

          {/* Marketing Emails */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-600" />
                  <Label htmlFor="marketingEmails" className="text-base cursor-pointer">
                    Marketing & Promotional Emails
                  </Label>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Receive occasional emails about webinars, case studies, accessibility tips, 
                  and special offers. You can unsubscribe anytime.
                </p>
              </div>
              <Switch
                id="marketingEmails"
                checked={consents.marketingEmails}
                onCheckedChange={() => handleToggle('marketingEmails')}
              />
            </div>
          </div>

          <Separator />

          {/* Data Retention */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-gray-600" />
                  <Label htmlFor="dataRetention" className="text-base cursor-pointer">
                    Auto-Delete Scan Data (30 Days)
                  </Label>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Automatically delete your scan results after 30 days for enhanced privacy. 
                  Disable this to keep your scan history indefinitely.
                </p>
              </div>
              <Switch
                id="dataRetention"
                checked={consents.dataRetention30Days}
                onCheckedChange={() => handleToggle('dataRetention30Days')}
              />
            </div>
          </div>

          {/* Info Box */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Note:</strong> Regardless of these settings, we never sell your data to third parties. 
              Your scan results are always private and encrypted.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            Reset to Defaults
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleSave}
              disabled={!hasChanges}
            >
              Save Preferences
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
