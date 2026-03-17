import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Clock, Bot } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import StatusBadge from '@/components/StatusBadge';
import PriorityBadge from '@/components/PriorityBadge';

import useAuth from '@/hooks/useAuth';
import { useTicket, useTicketMutations } from '@/hooks/useTickets';
import { toast } from 'sonner';

const TicketDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { data: ticket } = useTicket(id ?? '');
    console.log("ticket", id, ticket)
    const [replyText, setReplyText] = useState('');
    const agentSuggestion = ticket?.agentSuggestionId
    const auditLogs = []
    const { addReply } = useTicketMutations()
    //dummyAuditLogs.filter(log => log.ticketId === id);


    if (!ticket) {
        return (
            <div className="space-y-6">
                <div className="flex items-center space-x-2">
                    <Button variant="ghost" onClick={() => navigate('/tickets')}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Tickets
                    </Button>
                </div>
                <Card>
                    <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">Ticket not found.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const handleAddReply = () => {
        if (!id || !replyText) return;
        addReply.mutateAsync({ id, replyData: { content: replyText } }, {
            onSuccess: () => toast.success('reply added to the ticket!')
        });
    };

    const canReply = user?.role === 'admin' || user?.role === 'agent';


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-2">
                <Button variant="ghost" onClick={() => navigate('/tickets')}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Tickets
                </Button>
            </div>

            {/* Ticket Details */}
            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div>
                            <CardTitle className="text-2xl">{ticket.title}</CardTitle>
                            <CardDescription className="mt-2">
                                Created by {ticket?.createdBy?.name} on {new Date(ticket.createdAt).toLocaleString()}
                            </CardDescription>
                        </div>
                        <div className="flex items-center space-x-2">
                            <StatusBadge status={ticket.status} />
                            {ticket.priority && <PriorityBadge priority={ticket.priority} />}
                            <Badge variant="outline" className="capitalize">
                                {ticket.category}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="whitespace-pre-wrap">{ticket.description}</p>
                </CardContent>
            </Card>

            {/* AI Agent Suggestion */}
            {agentSuggestion && canReply && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Bot className="mr-2 h-5 w-5" />
                            AI Agent Suggestion
                        </CardTitle>
                        <CardDescription>
                            Confidence: {agentSuggestion.confidence !== undefined ? Math.round(agentSuggestion.confidence * 100) : 'N/A'}% •
                            Predicted Category: {agentSuggestion.predictedCategory} •
                            {agentSuggestion.autoClosed ? 'Auto-closed' : 'Awaiting review'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-medium mb-2">Draft Reply:</h4>
                            <div className="bg-accent/50 p-4 rounded-lg">
                                <p className="whitespace-pre-wrap">{agentSuggestion.draftReply}</p>
                            </div>
                        </div>
                        {Array.isArray(agentSuggestion?.articleIds) && agentSuggestion.articleIds.length > 0 && (
                            <div>
                                <h4 className="font-medium mb-2">Referenced Articles:</h4>
                                <div className="space-y-1">
                                    {agentSuggestion.articleIds.map((articleId, index) => (
                                        <Badge key={articleId} variant="secondary">
                                            Article {index + 1}: {articleId}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Reply Form */}
            {canReply && (
                <Card>
                    <CardHeader>
                        <CardTitle>Add Reply</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Textarea
                            placeholder="Type your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            rows={4}
                        />
                        <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setReplyText('')}>
                                Clear
                            </Button>
                            <Button
                                onClick={() => handleAddReply()}

                                disabled={!replyText.trim() && addReply.isPending}>
                                <Send className="mr-2 h-4 w-4" />
                                Send Reply
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Audit Timeline */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Clock className="mr-2 h-5 w-5" />
                        Activity Timeline
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {auditLogs.map((log) => (
                            <div key={log._id} className="flex items-start space-x-3">
                                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium">
                                            {log.action.replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase())}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                    <p className="text-xs text-muted-foreground capitalize">
                                        By {log.actor}
                                    </p>
                                    {Object.keys(log.meta).length > 0 && (
                                        <div className="mt-1 text-xs text-muted-foreground">
                                            {JSON.stringify(log.meta, null, 2)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default TicketDetail;
