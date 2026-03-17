import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';

import { Link } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { useArticles } from '@/hooks/useKb';
import Loader from '@/components/Loader';

const KnowledgeBase: React.FC = () => {
    const { user } = useAuth();
    const { data: articles, isLoading } = useArticles()
    const [searchQuery, setSearchQuery] = useState('');
    console.log(articles)
    const isAdmin = user?.role === 'admin';
    const canEdit = user?.role === 'admin' || user?.role === 'agent';

    // Filter articles based on search query
    const filteredArticles = articles?.filter(article => {
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                article.title.toLowerCase().includes(query) ||
                article.body.toLowerCase().includes(query) ||
                article.tags.some(tag => tag.toLowerCase().includes(query))
            );
        }
        return true;
    });

    if (isLoading) <Loader />

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Knowledge Base</h1>
                    <p className="text-muted-foreground">
                        Search and manage support articles
                    </p>
                </div>
                {isAdmin && (
                    <Link to="/knowledge-base/new">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            New Article
                        </Button>
                    </Link>
                )}
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                            placeholder="Search articles by title, content, or tags..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Articles Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredArticles?.length === 0 ? (
                    <div className="col-span-full">
                        <Card>
                            <CardContent className="py-8 text-center">
                                <p className="text-muted-foreground">
                                    {searchQuery ? 'No articles found matching your search.' : 'No articles available.'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    filteredArticles?.map((article) => (
                        <Card key={article._id} className="hover:bg-accent/50 transition-colors">
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                                        <CardDescription className="mt-2">
                                            Updated {new Date(article.updatedAt).toLocaleDateString()}
                                        </CardDescription>
                                    </div>
                                    {canEdit && (
                                        <div className="flex space-x-1 ml-2">
                                            <Link to={`/knowledge-base/${article._id}/edit`}>
                                                <Button variant="ghost" size="sm">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {isAdmin && (
                                                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                                    {article.body}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {article.tags.map((tag) => (
                                        <Badge key={tag} variant="secondary" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                                <div className="mt-4">
                                    <Badge
                                        variant={article.status === 'published' ? 'default' : 'outline'}
                                        className="capitalize"
                                    >
                                        {article.status}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default KnowledgeBase;
