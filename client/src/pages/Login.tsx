import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, HelpCircle } from 'lucide-react';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema, type LoginCredentials } from '@/schema/validations';
import { zodResolver } from '@hookform/resolvers/zod';

/**
 * Login page component.
 * 
 * Renders a login form for users to sign in to their HelpDesk account.
 * Utilizes react-hook-form for form state management and validation with Zod.
 * On successful login, navigates the user to the dashboard.
 */
const Login: React.FC = () => {
    // Initialize the form with Zod schema validation
    const form = useForm<LoginCredentials>({
        resolver: zodResolver(loginSchema)
    });

    // Get the login mutation from the authentication hook

    const { mutateAsync: login, isPending: isLoading } = useLogin();

    // React Router navigation hook
    const navigate = useNavigate();

    /**
     * Handles form submission.
     * Calls the login mutation and navigates to dashboard on success.
     * @param credentials - The login credentials from the form
     */
    const onSubmit = async (credentials: LoginCredentials) => {
        try {
            await login(credentials, {
                onSuccess: () => navigate('/dashboard'),
                onError: (error) => console.log("Login Error", error)
            });
            form.reset();

        } catch (err) {
            // Log form errors if login fails
            console.log(form.formState.errors);
        }
    };



    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    {/* Help icon at the top of the card */}
                    <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                        <HelpCircle className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl">Welcome back</CardTitle>
                    <CardDescription>
                        Sign in to your HelpDesk account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Login form */}
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                            {/* Email field */}
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="email">Email</Label>
                                        <FormControl>
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="john@example.com"
                                                {...field}
                                                value={field.value || ""}
                                                required
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Password field */}
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <Label htmlFor="password">Password</Label>
                                        <FormControl>
                                            <Input
                                                id="password"
                                                type="password"
                                                {...field}
                                                value={field.value || ""}
                                                required
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Submit button with loading indicator */}
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign in'
                                )}
                            </Button>
                        </form>
                    </Form>

                    {/* Link to registration page for users without an account */}
                    <div className="mt-6 text-center text-sm">
                        <p className="text-muted-foreground">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary hover:underline">
                                Sign up
                            </Link>
                        </p>
                    </div>

                    {/* Demo accounts info for quick access/testing */}
                    <div className="mt-4 p-3 bg-muted rounded-md">
                        <p className="text-xs text-muted-foreground mb-2">Demo accounts:</p>
                        <div className="space-y-1 text-xs">
                            <p><strong>Admin:</strong> admin@helpdesk.ai / admin123</p>
                            <p><strong>Agent:</strong> agent@helpdesk.ai / agent123</p>
                            <p><strong>User:</strong> user@example.com / user123</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Login;
