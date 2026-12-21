import { useMemo, useState } from "react";
import {
  ArrowRight,
  Compass,
  Globe2,
  Heart,
  LogIn,
  Moon,
  Orbit,
  Search,
  Sun,
  Users,
} from "lucide-react";
import {
  Avatar as AvatarRoot,
  AvatarFallback,
} from "../../../shared/components/ui/avatar";
import { Badge } from "../../../shared/components/ui/badge";
import { Button } from "../../../shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../shared/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../shared/components/ui/dropdown-menu";
import { Input } from "../../../shared/components/ui/input";
import { Separator } from "../../../shared/components/ui/separator";
import { Skeleton } from "../../../shared/components/ui/skeleton";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../shared/components/ui/tabs";
import { useAuth } from "../../auth/hooks/useAuth.js";
import AuthDialog from "../../auth/components/AuthDialog.jsx";
import Avatar from "../components/Avatar.jsx";
import PostCard from "../components/PostCard.jsx";
import PostComposer from "../components/PostComposer.jsx";
import { useFeed } from "../hooks/useFeed.js";

export default function SocialPage() {
  const { user, token, signOut } = useAuth();
  const { posts, loading, error, refresh, publish, like, comment } = useFeed();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [actionError, setActionError] = useState("");
  const [dark, setDark] = useState(
    () => localStorage.getItem("tp-theme") === "dark",
  );

  const visiblePosts = useMemo(() => {
    const filtered = posts.filter((post) =>
      `${post.authorName} ${post.username} ${post.text}`
        .toLowerCase()
        .includes(query.toLowerCase().replace(/^@/, "")),
    );
    if (sort === "liked")
      return [...filtered].sort((a, b) => b.likes.length - a.likes.length);
    if (sort === "commented")
      return [...filtered].sort(
        (a, b) => b.comments.length - a.comments.length,
      );
    return filtered;
  }, [posts, query, sort]);

  const voices = useMemo(() => {
    const authors = new Map();
    for (const post of posts) {
      const author = authors.get(post.username) || {
        username: post.username,
        name: post.authorName,
        posts: 0,
      };
      author.posts += 1;
      authors.set(post.username, author);
    }
    return [...authors.values()].sort((a, b) => b.posts - a.posts).slice(0, 5);
  }, [posts]);

  const featuredPost = useMemo(
    () => [...posts].sort((a, b) => b.likes.length - a.likes.length)[0],
    [posts],
  );
  const totalLikes = posts.reduce(
    (total, post) => total + post.likes.length,
    0,
  );
  const totalComments = posts.reduce(
    (total, post) => total + post.comments.length,
    0,
  );

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };
  const toggleTheme = () =>
    setDark((value) => {
      const next = !value;
      localStorage.setItem("tp-theme", next ? "dark" : "light");
      return next;
    });
  const handleLike = async (postId) => {
    if (!token) return openAuth("login");
    setActionError("");
    try {
      await like(postId);
    } catch (failure) {
      setActionError(failure.message);
    }
  };
  const handleComment = async (postId, text) => {
    if (!token) {
      openAuth("login");
      throw new Error("Sign in to comment");
    }
    await comment(postId, text);
  };
  const handlePublish = async (values) => {
    if (!token) {
      openAuth("login");
      throw new Error("Sign in to create a post");
    }
    await publish(values);
  };

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground transition-colors">
        <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
          <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-2 items-center px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
            <a
              className="flex w-fit items-center gap-2.5 font-sans text-[17px] font-semibold tracking-tight"
              href="/social"
              aria-label="TaskPlanet Social home"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Orbit className="size-[19px]" strokeWidth={1.7} />
              </span>
              <span>taskplanet</span>
            </a>
            <div className="hidden text-sm font-medium text-muted-foreground lg:block">
              Social
            </div>
            <div className="flex items-center justify-self-end gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
                aria-label={dark ? "Use light theme" : "Use dark theme"}
                onClick={toggleTheme}
              >
                {dark ? <Sun /> : <Moon />}
              </Button>
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full"
                      aria-label="Account menu"
                    >
                      <AvatarRoot className="size-9">
                        <AvatarFallback className="bg-accent text-accent-foreground">
                          {user.name
                            .split(/[ .]/)
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")
                            .toUpperCase()}
                        </AvatarFallback>
                      </AvatarRoot>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuLabel className="font-normal">
                      <span className="block truncate text-sm font-medium">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        @{user.username}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={signOut}>
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  size="sm"
                  className="h-9 px-3"
                  onClick={() => openAuth("login")}
                >
                  <LogIn /> Sign in
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8 lg:px-8 xl:grid-cols-[220px_minmax(0,700px)_270px]">
          <aside className="hidden lg:block">
            <Card className="gap-0 rounded-2xl border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <Avatar name={user?.name || "TaskPlanet"} size="large" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {user?.name || "TaskPlanet community"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {user ? `@${user.username}` : "A place to share your day"}
                  </p>
                </div>
              </div>
              <Separator className="my-4" />
              <nav className="grid gap-1" aria-label="Social navigation">
                <Button
                  variant="secondary"
                  className="justify-start gap-3 rounded-lg bg-accent text-accent-foreground"
                >
                  <Users /> Social feed
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start gap-3 rounded-lg text-muted-foreground"
                  onClick={() =>
                    document
                      .getElementById("composer")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" })
                  }
                >
                  <Compass /> Create a post
                </Button>
              </nav>
            </Card>
            <p className="mt-4 px-2 text-xs leading-5 text-muted-foreground">
              Small moments, ideas, and progress from people in your community.
            </p>
          </aside>

          <main id="feed" className="min-w-0">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-sm font-medium text-primary">
                  TaskPlanet community
                </p>
                <h1 className="font-sans text-3xl font-medium tracking-tight">
                  Social
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Share a moment with the people around you.
                </p>
              </div>
              <Badge
                variant="outline"
                className="mb-1 hidden h-8 gap-1.5 border-border bg-card px-3 text-muted-foreground sm:inline-flex"
              >
                <Globe2 /> Public feed
              </Badge>
            </div>

            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search posts and people"
                aria-label="Search posts and people"
                className="h-11 rounded-xl border-border bg-card pl-10 shadow-sm placeholder:text-muted-foreground"
              />
              {query && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 px-2 text-muted-foreground"
                  onClick={() => setQuery("")}
                >
                  Clear
                </Button>
              )}
            </div>

            <PostComposer
              user={user}
              onPublish={handlePublish}
              busy={loading}
            />

            <div className="mb-3 mt-7 flex items-center justify-between gap-3">
              <h2 className="font-sans text-lg font-medium tracking-normal">
                Community posts
              </h2>
              <span className="text-xs tabular-nums text-muted-foreground">
                {visiblePosts.length}{" "}
                {visiblePosts.length === 1 ? "post" : "posts"}
              </span>
            </div>
            <Tabs value={sort} onValueChange={setSort} className="mb-4">
              <TabsList className="grid h-10 w-full max-w-[390px] grid-cols-3 rounded-xl border border-border bg-card p-1 shadow-sm">
                <TabsTrigger
                  value="recent"
                  className="rounded-lg text-xs sm:text-sm"
                >
                  Recent
                </TabsTrigger>
                <TabsTrigger
                  value="liked"
                  className="rounded-lg text-xs sm:text-sm"
                >
                  Most liked
                </TabsTrigger>
                <TabsTrigger
                  value="commented"
                  className="rounded-lg text-xs sm:text-sm"
                >
                  Most discussed
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {error && (
              <Card className="mb-3 flex flex-row items-center justify-between gap-3 border-destructive/30 bg-card px-4 py-3 text-sm">
                <span className="text-destructive">{error}</span>
                <Button size="sm" variant="outline" onClick={refresh}>
                  Retry
                </Button>
              </Card>
            )}
            {actionError && (
              <Card className="mb-3 flex flex-row items-center justify-between gap-3 border-destructive/30 bg-card px-4 py-3 text-sm">
                <span className="text-destructive">{actionError}</span>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Dismiss error"
                  onClick={() => setActionError("")}
                >
                  ×
                </Button>
              </Card>
            )}
            <div className="grid gap-3.5">
              {loading && !posts.length ? (
                <>
                  <Card className="gap-4 rounded-2xl border-border p-5 shadow-sm">
                    <div className="flex gap-3">
                      <Skeleton className="size-11 rounded-full" />
                      <div className="grid flex-1 gap-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-16 w-full" />
                  </Card>
                  <Card className="gap-4 rounded-2xl border-border p-5 shadow-sm">
                    <div className="flex gap-3">
                      <Skeleton className="size-11 rounded-full" />
                      <div className="grid flex-1 gap-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-16 w-full" />
                  </Card>
                </>
              ) : visiblePosts.length ? (
                visiblePosts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    user={user}
                    onLike={handleLike}
                    onComment={handleComment}
                  />
                ))
              ) : (
                !error && (
                  <Card className="items-center gap-3 rounded-2xl border-dashed border-border bg-card px-6 py-12 text-center shadow-none">
                    <div className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
                      <Orbit className="size-6" />
                    </div>
                    <CardTitle className="font-sans text-lg font-medium tracking-normal">
                      {query ? "No posts found" : "Your community starts here"}
                    </CardTitle>
                    <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                      {query
                        ? "Try another name or phrase."
                        : "Share the first update and give someone a reason to join the conversation."}
                    </p>
                    <Button
                      variant="outline"
                      className="mt-1"
                      onClick={() =>
                        query
                          ? setQuery("")
                          : document
                              .getElementById("composer")
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "center",
                              })
                      }
                    >
                      {query ? "Clear search" : "Create a post"}
                      <ArrowRight />
                    </Button>
                  </Card>
                )
              )}
            </div>
          </main>

          <aside className="hidden space-y-4 xl:block">
            <Card className="gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-sm">
              <CardHeader className="gap-1 border-b border-border bg-accent/50 px-4 py-4">
                <CardTitle className="font-sans text-base font-medium tracking-normal">
                  Feed pulse
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Activity from the posts here
                </p>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-3 px-4 py-4 text-center">
                <div>
                  <p className="text-xl font-medium tabular-nums">
                    {posts.length}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Posts
                  </p>
                </div>
                <div>
                  <p className="text-xl font-medium tabular-nums">
                    {totalLikes}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Likes
                  </p>
                </div>
                <div>
                  <p className="text-xl font-medium tabular-nums">
                    {totalComments}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Comments
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="gap-0 rounded-2xl border-border bg-card p-4 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between gap-3 p-0 pb-3">
                <div>
                  <CardTitle className="font-sans text-base font-medium tracking-normal">
                    People in the feed
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Open posts by an author
                  </p>
                </div>
                <Users className="size-[18px] text-muted-foreground" />
              </CardHeader>
              {voices.length ? (
                <div className="grid gap-1">
                  {voices.map((voice) => (
                    <Button
                      key={voice.username}
                      variant="ghost"
                      className="h-auto justify-start gap-2.5 px-2 py-2.5 text-left"
                      onClick={() => {
                        setQuery(voice.username);
                        document
                          .getElementById("feed")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <Avatar name={voice.name} size="small" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-foreground">
                          {voice.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          @{voice.username}
                        </span>
                      </span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {voice.posts}
                      </span>
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-muted/60 px-3 py-4 text-xs leading-5 text-muted-foreground">
                  Authors will appear here after the first post.
                </p>
              )}
              {query && (
                <Button
                  variant="link"
                  className="mt-2 h-auto justify-start px-1 py-1 text-xs"
                  onClick={() => setQuery("")}
                >
                  Show everyone
                </Button>
              )}
            </Card>

            {featuredPost && (
              <Card className="gap-0 rounded-2xl border-border bg-card p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <CardTitle className="font-sans text-base font-medium tracking-normal">
                    Getting noticed
                  </CardTitle>
                  <Heart className="size-[18px] text-primary" />
                </div>
                <p className="line-clamp-3 text-sm leading-5 text-muted-foreground">
                  {featuredPost.text || "A photo post from the community"}
                </p>
                <Separator className="my-3" />
                <Button
                  variant="ghost"
                  className="h-auto justify-between px-1 py-1 text-left"
                  onClick={() => {
                    setQuery(featuredPost.username);
                    document
                      .getElementById("feed")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="text-xs font-medium">
                    @{featuredPost.username}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {featuredPost.likes.length} likes <ArrowRight />
                  </span>
                </Button>
              </Card>
            )}
          </aside>
        </div>

        <nav
          className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-3 border-t border-border bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
          aria-label="Mobile navigation"
        >
          <Button
            variant="ghost"
            className="h-full flex-col gap-1 rounded-none text-primary"
            onClick={() =>
              document
                .getElementById("feed")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            <Users />
            <span className="text-[10px]">Social</span>
          </Button>
          <Button
            variant="ghost"
            className="h-full flex-col gap-1 rounded-none text-muted-foreground"
            onClick={() =>
              document
                .getElementById("composer")
                ?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
          >
            <Compass />
            <span className="text-[10px]">Create post</span>
          </Button>
          <Button
            variant="ghost"
            className="h-full flex-col gap-1 rounded-none text-muted-foreground"
            onClick={() => (user ? signOut() : openAuth("login"))}
          >
            {user ? <Avatar name={user.name} size="small" /> : <LogIn />}
            <span className="text-[10px]">{user ? "Sign out" : "Sign in"}</span>
          </Button>
        </nav>
        <AuthDialog
          open={authOpen}
          onOpenChange={setAuthOpen}
          initialMode={authMode}
        />
      </div>
    </div>
  );
}