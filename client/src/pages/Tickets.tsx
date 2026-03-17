import React, { useState } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Plus } from 'lucide-react';

import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';
import { Link } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { useTickets } from '@/hooks/useTickets';

const Tickets: React.FC = () => {
    const { user } = useAuth()
    const { data } = useTickets();
    console.log('tickets', data)
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');

    // Filter tickets based on user role and filters
    const filteredTickets = data?.filter(ticket => {
        // Role-based filtering
        if (user?.role === 'user' && ticket.createdBy !== user.id) {
            return false;
        }

        // Search filter
        if (searchQuery && !ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !ticket.description.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }

        // Status filter
        if (statusFilter !== 'all' && ticket.status !== statusFilter) {
            return false;
        }

        // Category filter
        if (categoryFilter !== 'all' && ticket.category !== categoryFilter) {
            return false;
        }

        return true;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Support Tickets</h1>
                    <p className="text-muted-foreground">
                        Manage and track support requests
                    </p>
                </div>
                <Link to="/tickets/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Ticket
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                <Input
                                    placeholder="Search tickets..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="open">Open</SelectItem>
                                <SelectItem value="triaged">Triaged</SelectItem>
                                <SelectItem value="waiting_human">Waiting for Agent</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                <SelectItem value="billing">Billing</SelectItem>
                                <SelectItem value="tech">Technical</SelectItem>
                                <SelectItem value="shipping">Shipping</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Tickets List */}
            <div className="space-y-4">
                {filteredTickets?.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center">
                            <p className="text-muted-foreground">No tickets found matching your criteria.</p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredTickets?.map((ticket) => (
                        <Card key={ticket._id} className="hover:bg-accent/50 transition-colors">
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <Link
                                            to={`/tickets/${ticket._id}`}
                                            className="font-semibold hover:text-primary transition-colors block"
                                        >
                                            {ticket.title}
                                        </Link>
                                        <p className="text-muted-foreground mt-1 line-clamp-2">
                                            {ticket.description}
                                        </p>
                                        <div className="flex items-center space-x-2 mt-3">
                                            <StatusBadge status={ticket.status} />
                                            {ticket.priority && <PriorityBadge priority={ticket.priority} />}
                                            <Badge variant="outline" className="capitalize">
                                                {ticket.category}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="text-sm text-muted-foreground ml-4">
                                        <p>{new Date(ticket.createdAt).toLocaleDateString()}</p>
                                        <p>{new Date(ticket.createdAt).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default Tickets;
