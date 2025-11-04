"use client";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getSupabaseClient } from "@/lib/supabase/client";
import { User } from "@/types";
import { useRouter } from "next/navigation";
import React from "react";

export default function ProfilePage() {
  const [avatarUrl, setAvatarUrl] = React.useState<string>("");
  const [displayName, setDisplayName] = React.useState<string>("");
  const { user, loading } = useAuth();
  const [username, setUsername] = React.useState<string>("");
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [bio, setBio] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [profile, setProfile] = React.useState<User | null>(null);
  const router = useRouter();
  const supabase = getSupabaseClient();
  const { toast } = useToast();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("id", user!.id)
          .single();
        if (error) {
          throw error;
        }
        setProfile(data as User);
        setUsername(data.username || "");
        setDisplayName(data.display_name || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatar_url || "");
      } catch (err) {
        toast({
          title: "获取用户资料失败",
          description: (err as Error).message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user, router, toast]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      return toast({
        title: "请先登录",
        description: "请先登录",
        variant: "destructive",
      });
    }
    try {
      const { data, error } = await supabase
        .from("user_profiles")
        .upsert([{
            id: user.id,
          username,
          display_name: displayName,
          bio,
          avatar_url: avatarUrl,
        }])
        .eq("id", user.id)
        .select();
      if (error) {
        throw error;
      }
      setProfile(data[0] as User);

      toast({
        title: "个人资料已更新",
        description: "您的个人资料已成功更新",
      });
    } catch (err) {
      toast({
        title: "保存用户资料失败",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p>加载中...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>个人资料</CardTitle>{" "}
          <CardDescription>查看和编辑您的个人资料信息</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="flex justify-center mb-4">
              <Avatar className="h-24 w-24">
                <AvatarImage
                  src={avatarUrl || "/placeholder.svg?height=96&width=96"}
                  alt={displayName || "用户头像"}
                />
                <AvatarFallback>
                  {displayName?.charAt(0) ||
                    username?.charAt(0) ||
                    user?.email?.charAt(0) ||
                    "U"}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="space-y-2">
              <Label htmlFor="avatarUrl">头像 URL</Label>
              <Input
                id="avatarUrl"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="输入头像图片的Url"
                disabled={isSubmitting}
              />
              <p className="text-xs text-muted-foreground">
                推荐使用 Gravatar 或其他图片托管服务的 URL
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">用户名</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="输入您的用户名"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">显示名称</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="输入您的显示名称"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">个人简介</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="介绍一下您自己..."
                rows={4}
                disabled={isSubmitting}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              variant={"outline"}
              type="button"
              onClick={() => router.push("/dashboard")}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "保存中..." : "保存更改"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
