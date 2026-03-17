import React from 'react';

import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTicketMutations } from '@/hooks/useTickets';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";

import { ticketSchema, type TicketData } from '@/schema/validations';



const NewTicket: React.FC = () => {
    const navigate = useNavigate();
    const { createTicket } = useTicketMutations();

    const form = useForm<TicketData>({
        resolver: zodResolver(ticketSchema),
        defaultValues: {
            title: "",
            category: "other",
            description: "",
        },
    });

    const isLoading = createTicket.isPending;

    const onSubmit = async (values: TicketData) => {
        try {
            await createTicket.mutateAsync(values, {
                onSuccess: () => {
                    navigate('/tickets');
                    toast.success("Ticket created successfully! AI triage is in progress...");
                },
                onError: (error: any) => {
                    toast.error("Failed to create ticket");
                }
            });
            form.reset();
        } catch (err) {
            // Optionally handle form errors
            // Errors are shown via FormMessage
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-2">
                <Button variant="ghost" onClick={() => navigate('/tickets')}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Tickets
                </Button>
            </div>

            {/* Form */}
            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Create New Support Ticket</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
                            {/* Title */}
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="title">Title *</Label>
                                        <FormControl>
                                            <Input
                                                id="title"
                                                placeholder="Brief description of your issue"
                                                {...field}
                                                required
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Category */}
                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="category">Category</Label>
                                        <FormControl>
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                defaultValue="other"
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="billing">Billing</SelectItem>
                                                    <SelectItem value="tech">Technical</SelectItem>
                                                    <SelectItem value="shipping">Shipping</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Description */}
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="description">Description *</Label>
                                        <FormControl>
                                            <Textarea
                                                id="description"
                                                placeholder="Please provide detailed information about your issue..."
                                                rows={6}
                                                {...field}
                                                required
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="flex justify-end space-x-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => navigate('/tickets')}
                                    disabled={isLoading}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        'Create Ticket'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
};

export default NewTicket;