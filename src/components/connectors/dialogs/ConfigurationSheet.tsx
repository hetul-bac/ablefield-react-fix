import { motion } from "motion/react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import { Switch } from "../../ui/switch";
import { ScrollArea } from "../../ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "../../ui/sheet";
import {
  Settings,
  Shield,
  Activity,
  CheckCircle2,
  Play,
  Loader2,
} from "lucide-react";
import { ConnectorLogo } from "../ui/ConnectorLogo";
import { getConnectorConfigForm } from "../config-forms";
import type {
  Connector,
  ConnectorConfig,
  ConnectionLog,
  ConnectorPermissions,
} from "../types";

interface ConfigurationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedConnector: Connector | null;
  connectorConfig: ConnectorConfig;
  markAsConnected: boolean;
  permissions: ConnectorPermissions;
  connectionLogs: ConnectionLog[];
  testing: boolean;
  onConfigChange: (key: string, value: string) => void;
  onPermissionChange: (key: string, value: boolean) => void;
  onConnectionToggle: (checked: boolean) => void;
  onTestConnection: () => void;
  onSave: () => void;
}

export function ConfigurationSheet({
  open,
  onOpenChange,
  selectedConnector,
  connectorConfig,
  markAsConnected,
  permissions,
  connectionLogs,
  testing,
  onConfigChange,
  onPermissionChange,
  onConnectionToggle,
  onTestConnection,
  onSave,
}: ConfigurationSheetProps) {
  if (!selectedConnector) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='sm:max-w-[700px] overflow-y-auto p-6'>
        <SheetHeader>
          <div className='flex items-start gap-4 mb-4'>
            {/* Large Logo */}
            <div className='shrink-0'>
              <ConnectorLogo
                logo={selectedConnector.logo}
                logoType={selectedConnector.logoType}
                name={selectedConnector.name}
                size='lg'
              />
            </div>

            {/* Title & Description */}
            <div className='flex-1'>
              <SheetTitle className='text-2xl mb-1'>
                {selectedConnector.name}
              </SheetTitle>
              <SheetDescription className='text-base'>
                {selectedConnector.description}
              </SheetDescription>
            </div>

            {/* Animated Status Badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              {markAsConnected ? (
                <Badge className='bg-green-100 text-green-700 border-0'>
                  <CheckCircle2 className='h-3 w-3 mr-1' />
                  Connected
                </Badge>
              ) : (
                <Badge variant='outline'>Not Connected</Badge>
              )}
            </motion.div>
          </div>
        </SheetHeader>

        {/* Tabbed Content */}
        <Tabs defaultValue='general' className='mt-6'>
          <TabsList className='grid w-full grid-cols-3'>
            <TabsTrigger value='general'>
              <Settings className='h-4 w-4 mr-2' />
              General
            </TabsTrigger>
            <TabsTrigger value='permissions'>
              <Shield className='h-4 w-4 mr-2' />
              Permissions
            </TabsTrigger>
            <TabsTrigger value='status'>
              <Activity className='h-4 w-4 mr-2' />
              Status
            </TabsTrigger>
          </TabsList>

          <TabsContent value='general' className='space-y-6 mt-6'>
            {getConnectorConfigForm(
              selectedConnector.id,
              connectorConfig,
              onConfigChange
            )}

            {/* Connection Toggle at Bottom of General Tab */}
            <div className='flex items-center justify-between pt-6 border-t'>
              <Label htmlFor='mark-connected' className='cursor-pointer'>
                Connected
              </Label>

              <div className='flex items-center gap-3'>
                {/* Status text with animation */}
                <motion.span
                  key={markAsConnected ? "connected" : "disconnected"}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className='text-sm'
                >
                  {markAsConnected ? (
                    <span className='text-green-600 dark:text-green-400'>
                      Active
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>Inactive</span>
                  )}
                </motion.span>

                {/* Animated switch wrapper */}
                <motion.div
                  animate={{
                    scale: markAsConnected ? [1, 1.05, 1] : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <Switch
                    id='mark-connected'
                    checked={markAsConnected}
                    onCheckedChange={onConnectionToggle}
                  />
                </motion.div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='permissions' className='space-y-6 mt-6'>
            <div className='space-y-4'>
              <div className='flex items-center justify-between p-4 border rounded-lg'>
                <div className='space-y-1'>
                  <Label className='text-base'>Read Access</Label>
                  <p className='text-sm text-muted-foreground'>
                    Allow {selectedConnector.name} to read data from Ablefield
                  </p>
                </div>
                <Switch
                  checked={permissions.read}
                  onCheckedChange={(checked) =>
                    onPermissionChange("read", checked)
                  }
                />
              </div>

              <div className='flex items-center justify-between p-4 border rounded-lg'>
                <div className='space-y-1'>
                  <Label className='text-base'>Write Access</Label>
                  <p className='text-sm text-muted-foreground'>
                    Allow {selectedConnector.name} to write data to Ablefield
                  </p>
                </div>
                <Switch
                  checked={permissions.write}
                  onCheckedChange={(checked) =>
                    onPermissionChange("write", checked)
                  }
                />
              </div>

              <div className='flex items-center justify-between p-4 border rounded-lg'>
                <div className='space-y-1'>
                  <Label className='text-base'>Execute Actions</Label>
                  <p className='text-sm text-muted-foreground'>
                    Allow {selectedConnector.name} to perform automated tasks
                  </p>
                </div>
                <Switch
                  checked={permissions.execute}
                  onCheckedChange={(checked) =>
                    onPermissionChange("execute", checked)
                  }
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value='status' className='space-y-6 mt-6'>
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm font-medium'>Test Connection</span>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={onTestConnection}
                  disabled={testing}
                  aria-label={testing ? "Testing connection" : "Run test"}
                >
                  {testing ? (
                    <>
                      <Loader2 className='h-4 w-4 mr-2 animate-spin' aria-hidden />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Play className='h-4 w-4 mr-2' aria-hidden />
                      Run Test
                    </>
                  )}
                </Button>
              </div>

              {/* Connection Logs */}
              <ScrollArea className='h-[200px] border rounded-lg p-4'>
                {connectionLogs.length === 0 ? (
                  <p className='text-sm text-muted-foreground text-center py-4'>
                    No connection activity yet
                  </p>
                ) : (
                  <div className='space-y-2'>
                    {connectionLogs.map((log, i) => (
                      <div key={i} className='text-sm flex gap-2'>
                        <span className='text-muted-foreground shrink-0'>
                          {log.timestamp}
                        </span>
                        <span
                          className={
                            log.type === "success"
                              ? "text-green-600 dark:text-green-400"
                              : log.type === "error"
                              ? "text-red-600 dark:text-red-400"
                              : "text-foreground"
                          }
                        >
                          {log.message}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>

        <SheetFooter className='mt-6 p-0 flex-row gap-4'>
          <Button
            onClick={onSave}
            className='bg-brand-blue hover:bg-brand-blue/90 text-white'
          >
            Save Configuration
          </Button>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
