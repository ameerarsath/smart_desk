import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Settings as SettingsIcon, Save } from 'lucide-react';

import { toast } from 'sonner';
import useAuth from '@/hooks/useAuth';
import { useConfig } from '@/hooks/useAdmin';


const Settings: React.FC = () => {
    const { user } = useAuth();
    const { data: config } = useConfig()

    const [loading, setLoading] = useState(false);


    if (user?.role !== 'admin') {
        return (
            <div className="space-y-6">
                <Card>
                    <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">Access denied. Admin privileges required.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const handleSave = async () => {
        setLoading(true);
        try {
            // Simulate API call to PUT /api/config
            await new Promise(resolve => setTimeout(resolve, 1000));

            toast.success(
                "Success", {
                description: "Configuration updated successfully.",
            });
        } catch (error) {
            toast.error(
                "Error", {
                description: "Failed to update configuration.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold flex items-center">
                    <SettingsIcon className="mr-3 h-8 w-8" />
                    Settings
                </h1>
                <p className="text-muted-foreground">
                    Configure AI agent behavior and system settings
                </p>
            </div>

            {/* AI Agent Configuration */}
            <Card>
                <CardHeader>
                    <CardTitle>AI Agent Configuration</CardTitle>
                    <CardDescription>
                        Control how the AI agent processes and responds to tickets
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Auto-Close Tickets</Label>
                            <p className="text-sm text-muted-foreground">
                                Automatically close tickets when confidence is high enough
                            </p>
                        </div>
                        <Switch
                            checked={config?.autoCloseEnabled}

                        />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                        <Label htmlFor="confidence">Confidence Threshold</Label>
                        <Input
                            id="confidence"
                            type="number"
                            min="0"
                            max="1"
                            step="0.01"
                            value={config?.confidenceThreshold}

                        />
                        <p className="text-sm text-muted-foreground">
                            Minimum confidence score (0-1) required for auto-closing tickets
                        </p>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                        <Label htmlFor="sla">SLA Hours</Label>
                        <Input
                            id="sla"
                            type="number"
                            min="1"
                            value={config?.slaHours}

                        />
                        <p className="text-sm text-muted-foreground">
                            Service Level Agreement response time in hours
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* System Status */}
            <Card>
                <CardHeader>
                    <CardTitle>System Status</CardTitle>
                    <CardDescription>
                        Current system health and performance metrics
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                                <p className="font-medium">AI Agent Status</p>
                                <p className="text-sm text-muted-foreground">Online & Processing</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                                <p className="font-medium">Knowledge Base</p>
                                <p className="text-sm text-muted-foreground">All systems operational</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                            <div>
                                <p className="font-medium">Background Jobs</p>
                                <p className="text-sm text-muted-foreground">Processing queue</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                                <p className="font-medium">Database</p>
                                <p className="text-sm text-muted-foreground">Connected</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    {loading ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
    );
};

export default Settings;