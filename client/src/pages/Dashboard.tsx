import React from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Ticket,
    CheckCircle,
    Clock,
    AlertTriangle,
    TrendingUp,
    Users,
    BookOpen,
    Plus
} from 'lucide-react';

import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import { Link } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';

const Dashboard: React.FC = () => {
    const { user } = useAuth()

    const recentTickets = {}



    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
                    <p className="text-muted-foreground">
                        Here's what's happening with your helpdesk today.
                    </p>
                </div>
                <Link to="/tickets/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Ticket
                    </Button>
                </Link>
            </div>



            {/* Recent Activity */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent Tickets */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Tickets</CardTitle>
                        <CardDescription>Latest support requests</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">

                        </div>
                        <div className="mt-4">
                            <Link to="/tickets">
                                <Button variant="outline" className="w-full">
                                    View All Tickets
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common tasks and shortcuts</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Link to="/tickets/new" className="block">
                            <Button variant="outline" className="w-full justify-start">
                                <Plus className="mr-2 h-4 w-4" />
                                Create New Ticket
                            </Button>
                        </Link>

                        {(user?.role === 'admin' || user?.role === 'agent') && (
                            <Link to="/knowledge-base" className="block">
                                <Button variant="outline" className="w-full justify-start">
                                    <BookOpen className="mr-2 h-4 w-4" />
                                    Browse Knowledge Base
                                </Button>
                            </Link>
                        )}

                        <Link to="/tickets?status=waiting_human" className="block">
                            <Button variant="outline" className="w-full justify-start">
                                <Clock className="mr-2 h-4 w-4" />
                                Review Pending Tickets
                            </Button>
                        </Link>

                        {user?.role === 'admin' && (
                            <Link to="/settings" className="block">
                                <Button variant="outline" className="w-full justify-start">
                                    <Users className="mr-2 h-4 w-4" />
                                    Manage Settings
                                </Button>
                            </Link>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* System Status */}
            <Card>
                <CardHeader>
                    <CardTitle>System Status</CardTitle>
                    <CardDescription>AI agent performance and system health</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                                <p className="font-medium">AI Agent</p>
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
                                <p className="font-medium">Auto-Resolution</p>
                                <p className="text-sm text-muted-foreground">85% confidence threshold</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Dashboard;